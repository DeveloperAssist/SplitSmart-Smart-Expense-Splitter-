import { Router } from 'express';
import { sqlite } from '../db/index.js';
import { calculateSettlements } from '../utils/minCashFlow.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

/**
 * GET /api/groups/:groupId/settlements
 */
router.get('/groups/:groupId/settlements', (req, res) => {
  try {
    const groupId = parseInt(req.params.groupId);

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const members = sqlite
      .prepare(
        `SELECT u.id, u.name, u.email, u.upi_id as upiId
        FROM group_members gm
        INNER JOIN users u ON gm.user_id = u.id
        WHERE gm.group_id = ?`
      )
      .all(groupId);

    const expenseRows = sqlite
      .prepare('SELECT e.id, e.paid_by as paidBy, e.amount FROM expenses e WHERE e.group_id = ?')
      .all(groupId);

    const expensesWithSplits = expenseRows.map((expense) => {
      const splits = sqlite
        .prepare('SELECT user_id as userId, amount FROM expense_splits WHERE expense_id = ?')
        .all(expense.id);
      return { ...expense, splits };
    });

    const optimizedTransactions = calculateSettlements(expensesWithSplits, members);

    const existingSettlements = sqlite
      .prepare(
        `SELECT s.id, s.payer_id as payerId, s.payee_id as payeeId,
          s.amount, s.is_settled as isSettled, s.settled_at as settledAt
        FROM settlements s WHERE s.group_id = ?`
      )
      .all(groupId);

    const result = optimizedTransactions.map((txn) => {
      const existingMatch = existingSettlements.find(
        (s) =>
          s.payerId === txn.from &&
          s.payeeId === txn.to &&
          Math.abs(s.amount - txn.amount) < 0.01 &&
          s.isSettled
      );

      return {
        id: existingMatch?.id || null,
        from: txn.from,
        to: txn.to,
        amount: txn.amount,
        fromName: txn.fromName,
        toName: txn.toName,
        toUpiId: txn.toUpiId,
        isSettled: existingMatch?.isSettled || false,
        settledAt: existingMatch?.settledAt || null,
      };
    });

    const debtPairs = new Set();
    expensesWithSplits.forEach((expense) => {
      if (expense.splits) {
        expense.splits.forEach((split) => {
          if (split.userId !== expense.paidBy) {
            debtPairs.add(`${split.userId}->${expense.paidBy}`);
          }
        });
      }
    });

    res.json({
      settlements: result,
      savings: {
        original: debtPairs.size,
        optimized: optimizedTransactions.length,
        saved: Math.max(0, debtPairs.size - optimizedTransactions.length),
      },
    });
  } catch (err) {
    console.error('Get settlements error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/settlements/:id/settle
 */
router.post('/settlements/:id/settle', (req, res) => {
  try {
    const { id } = req.params;

    if (id && id !== 'null' && id !== 'undefined') {
      const existing = sqlite
        .prepare('SELECT * FROM settlements WHERE id = ?')
        .get(parseInt(id));

      if (existing) {
        sqlite
          .prepare("UPDATE settlements SET is_settled = 1, settled_at = datetime('now') WHERE id = ?")
          .run(parseInt(id));

        return res.json({ message: 'Settlement marked as completed' });
      }
    }

    const { groupId, from, to, amount } = req.body;

    if (!groupId || !from || !to || !amount) {
      return res.status(400).json({ error: 'groupId, from, to, and amount are required' });
    }

    const result = sqlite
      .prepare(
        'INSERT INTO settlements (group_id, payer_id, payee_id, amount, is_settled, settled_at) VALUES (?, ?, ?, ?, 1, datetime(?))'
      )
      .run(parseInt(groupId), parseInt(from), parseInt(to), parseFloat(amount), new Date().toISOString());

    res.json({
      id: result.lastInsertRowid,
      message: 'Settlement marked as completed',
    });
  } catch (err) {
    console.error('Settle error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/analytics/monthly
 */
router.get('/analytics/monthly', (req, res) => {
  try {
    const userId = req.user.id;

    const monthlySpending = sqlite
      .prepare(
        `SELECT
          strftime('%Y-%m', e.date) as monthKey,
          strftime('%Y-%m', e.date) as month,
          SUM(es.amount) as amount
        FROM expense_splits es
        INNER JOIN expenses e ON es.expense_id = e.id
        INNER JOIN group_members gm ON e.group_id = gm.group_id AND gm.user_id = ?
        WHERE es.user_id = ?
        GROUP BY monthKey
        ORDER BY monthKey ASC
        LIMIT 12`
      )
      .all(userId, userId);

    const memberSpending = sqlite
      .prepare(
        `SELECT
          strftime('%Y-%m', e.date) as month,
          u.name,
          SUM(es.amount) as amount
        FROM expense_splits es
        INNER JOIN expenses e ON es.expense_id = e.id
        INNER JOIN users u ON es.user_id = u.id
        INNER JOIN group_members gm ON e.group_id = gm.group_id AND gm.user_id = ?
        GROUP BY month, u.name
        ORDER BY strftime('%Y-%m', e.date) ASC`
      )
      .all(userId);

    const memberChart = {};
    memberSpending.forEach((row) => {
      if (!memberChart[row.month]) {
        memberChart[row.month] = { month: row.month };
      }
      memberChart[row.month][row.name] = row.amount;
    });

    res.json({
      monthlySpending,
      memberSpending: Object.values(memberChart),
    });
  } catch (err) {
    console.error('Monthly analytics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/analytics/category
 */
router.get('/analytics/category', (req, res) => {
  try {
    const userId = req.user.id;

    const categoryBreakdown = sqlite
      .prepare(
        `SELECT
          e.category,
          SUM(es.amount) as value
        FROM expense_splits es
        INNER JOIN expenses e ON es.expense_id = e.id
        INNER JOIN group_members gm ON e.group_id = gm.group_id AND gm.user_id = ?
        WHERE es.user_id = ?
        GROUP BY e.category
        ORDER BY value DESC`
      )
      .all(userId, userId);

    res.json({ categoryBreakdown });
  } catch (err) {
    console.error('Category analytics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/analytics/overview
 */
router.get('/analytics/overview', (req, res) => {
  try {
    const userId = req.user.id;

    const totalExpenses =
      sqlite
        .prepare(
          `SELECT COALESCE(SUM(es.amount), 0) as total
          FROM expense_splits es
          INNER JOIN expenses e ON es.expense_id = e.id
          INNER JOIN group_members gm ON e.group_id = gm.group_id AND gm.user_id = ?
          WHERE es.user_id = ?`
        )
        .get(userId, userId)?.total || 0;

    const totalGroups =
      sqlite
        .prepare('SELECT COUNT(*) as count FROM group_members WHERE user_id = ?')
        .get(userId)?.count || 0;

    const totalSettlements =
      sqlite
        .prepare(
          `SELECT COUNT(*) as count
          FROM settlements s
          INNER JOIN group_members gm ON s.group_id = gm.group_id AND gm.user_id = ?
          WHERE s.is_settled = 1`
        )
        .get(userId)?.count || 0;

    res.json({
      totalExpenses,
      totalGroups,
      totalSettlements,
      savings: 0,
    });
  } catch (err) {
    console.error('Overview error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
