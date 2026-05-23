import { Router } from 'express';
import { sqlite } from '../db/index.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

/**
 * GET /api/groups/:groupId/expenses
 */
router.get('/groups/:groupId/expenses', (req, res) => {
  try {
    const groupId = parseInt(req.params.groupId);

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const expenseList = sqlite
      .prepare(
        `SELECT
          e.id, e.group_id as groupId, e.paid_by as paidBy,
          u.name as paidByName, e.amount, e.description,
          e.category, e.split_type as splitType,
          e.date, e.created_at as createdAt
        FROM expenses e
        INNER JOIN users u ON e.paid_by = u.id
        WHERE e.group_id = ?
        ORDER BY e.date DESC, e.created_at DESC`
      )
      .all(groupId);

    const result = expenseList.map((expense) => {
      const splits = sqlite
        .prepare(
          `SELECT
            es.id, es.user_id as userId, u.name as userName,
            es.amount, es.is_paid as isPaid
          FROM expense_splits es
          INNER JOIN users u ON es.user_id = u.id
          WHERE es.expense_id = ?`
        )
        .all(expense.id);

      return { ...expense, splits };
    });

    res.json(result);
  } catch (err) {
    console.error('Get expenses error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/groups/:groupId/expenses
 */
router.post('/groups/:groupId/expenses', (req, res) => {
  try {
    const groupId = parseInt(req.params.groupId);
    const { description, amount, category, splitType, paidBy, date, splits } = req.body;

    if (!description || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Description and valid amount are required' });
    }

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const payerId = paidBy || req.user.id;

    const payerMembership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, payerId);

    if (!payerMembership) {
      return res.status(400).json({ error: 'Payer must be a group member' });
    }

    const result = sqlite
      .prepare(
        'INSERT INTO expenses (group_id, paid_by, amount, description, category, split_type, date) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        groupId,
        payerId,
        parseFloat(amount),
        description.trim(),
        category || 'other',
        splitType || 'equal',
        date || new Date().toISOString().split('T')[0]
      );

    const expenseId = result.lastInsertRowid;

    if (splits && splits.length > 0) {
      for (const split of splits) {
        sqlite
          .prepare('INSERT INTO expense_splits (expense_id, user_id, amount, is_paid) VALUES (?, ?, ?, 0)')
          .run(expenseId, split.userId, parseFloat(split.amount));
      }
    } else {
      const members = sqlite
        .prepare('SELECT user_id FROM group_members WHERE group_id = ?')
        .all(groupId);

      const perPerson = Math.round((parseFloat(amount) / members.length) * 100) / 100;

      for (const member of members) {
        sqlite
          .prepare('INSERT INTO expense_splits (expense_id, user_id, amount, is_paid) VALUES (?, ?, ?, 0)')
          .run(expenseId, member.user_id, perPerson);
      }
    }

    const created = sqlite
      .prepare(
        `SELECT
          e.id, e.group_id as groupId, e.paid_by as paidBy,
          u.name as paidByName, e.amount, e.description,
          e.category, e.split_type as splitType,
          e.date, e.created_at as createdAt
        FROM expenses e
        INNER JOIN users u ON e.paid_by = u.id
        WHERE e.id = ?`
      )
      .get(expenseId);

    const createdSplits = sqlite
      .prepare(
        `SELECT
          es.id, es.user_id as userId, u.name as userName,
          es.amount, es.is_paid as isPaid
        FROM expense_splits es
        INNER JOIN users u ON es.user_id = u.id
        WHERE es.expense_id = ?`
      )
      .all(expenseId);

    res.status(201).json({ ...created, splits: createdSplits });
  } catch (err) {
    console.error('Create expense error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/groups/:groupId/expenses/:expenseId
 */
router.delete('/groups/:groupId/expenses/:expenseId', (req, res) => {
  try {
    const groupId = parseInt(req.params.groupId);
    const expenseId = parseInt(req.params.expenseId);

    const membership = sqlite
      .prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.user.id);

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const expense = sqlite
      .prepare('SELECT id, paid_by FROM expenses WHERE id = ? AND group_id = ?')
      .get(expenseId, groupId);

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    sqlite.prepare('DELETE FROM expense_splits WHERE expense_id = ?').run(expenseId);
    sqlite.prepare('DELETE FROM expenses WHERE id = ?').run(expenseId);

    res.json({ message: 'Expense deleted' });
  } catch (err) {
    console.error('Delete expense error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
