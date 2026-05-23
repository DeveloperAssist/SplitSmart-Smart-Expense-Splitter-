/**
 * Min Cash Flow Algorithm
 *
 * Given a list of expenses and splits among N people, this algorithm
 * minimizes the number of transactions needed to settle all debts.
 *
 * Example:
 *   A owes B Rs.100, B owes C Rs.100
 *   Naive: 2 transactions (A->B, B->C)
 *   Optimized: 1 transaction (A->C Rs.100)
 *
 * Algorithm Steps:
 * 1. Calculate net balance for each person (total received - total paid)
 * 2. Separate into creditors (positive balance) and debtors (negative balance)
 * 3. Sort both lists by absolute amount (descending)
 * 4. Greedily match largest debtor with largest creditor
 * 5. The transfer amount is the minimum of the two absolute values
 * 6. Update balances and repeat until all settled
 *
 * Time Complexity: O(N^2) where N is the number of people
 * Space Complexity: O(N)
 */

/**
 * Calculate net balances from a list of expense splits
 * @param {Array} expenses - Array of { paidBy, splits: [{ userId, amount }] }
 * @param {Array} members - Array of { id, name, upiId }
 * @returns {Object} Map of userId -> net balance
 */
export function calculateNetBalances(expenses, members) {
  const balances = {};

  // Initialize all member balances to 0
  members.forEach((member) => {
    balances[member.id] = 0;
  });

  expenses.forEach((expense) => {
    const payerId = expense.paidBy;

    // The payer is owed money (positive balance increase)
    if (expense.splits && expense.splits.length > 0) {
      expense.splits.forEach((split) => {
        if (split.userId !== payerId) {
          // The payer gains credit (they paid on behalf of this person)
          balances[payerId] = (balances[payerId] || 0) + split.amount;
          // The split person owes money (negative balance)
          balances[split.userId] = (balances[split.userId] || 0) - split.amount;
        }
      });
    }
  });

  return balances;
}

/**
 * Core Min Cash Flow algorithm
 * Takes net balances and returns the minimum set of transactions
 * @param {Object} balances - Map of userId -> net balance
 * @param {Object} memberMap - Map of userId -> { name, upiId }
 * @returns {Array} Array of { from, to, amount, fromName, toName, toUpiId }
 */
export function minCashFlow(balances, memberMap = {}) {
  const transactions = [];

  // Create arrays of creditors and debtors
  const creditors = []; // people who are owed money (positive balance)
  const debtors = []; // people who owe money (negative balance)

  Object.entries(balances).forEach(([userId, balance]) => {
    // Round to 2 decimal places to avoid floating-point issues
    const rounded = Math.round(balance * 100) / 100;
    if (rounded > 0.01) {
      creditors.push({ userId, amount: rounded });
    } else if (rounded < -0.01) {
      debtors.push({ userId, amount: Math.abs(rounded) });
    }
  });

  // Sort by amount descending (largest first for greedy matching)
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0; // creditor index
  let j = 0; // debtor index

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    // Transfer the minimum of what's owed and what's due
    const transferAmount = Math.min(creditor.amount, debtor.amount);
    const roundedTransfer = Math.round(transferAmount * 100) / 100;

    if (roundedTransfer > 0.01) {
      const fromInfo = memberMap[debtor.userId] || {};
      const toInfo = memberMap[creditor.userId] || {};

      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: roundedTransfer,
        fromName: fromInfo.name || `User ${debtor.userId}`,
        toName: toInfo.name || `User ${creditor.userId}`,
        toUpiId: toInfo.upiId || null,
      });
    }

    // Update remaining amounts
    creditor.amount -= transferAmount;
    debtor.amount -= transferAmount;

    // Move to next creditor/debtor if settled
    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }

  return transactions;
}

/**
 * Complete settlement calculator
 * Takes raw expenses and members, returns optimized transactions
 * @param {Array} expenses - Array of expense objects with splits
 * @param {Array} members - Array of member objects
 * @returns {Array} Optimized transaction list
 */
export function calculateSettlements(expenses, members) {
  const balances = calculateNetBalances(expenses, members);

  const memberMap = {};
  members.forEach((m) => {
    memberMap[m.id] = { name: m.name, upiId: m.upiId || null };
  });

  return minCashFlow(balances, memberMap);
}

/**
 * Calculate how many transactions were saved
 * @param {Array} expenses - Original expenses
 * @param {Array} optimizedTransactions - Result of minCashFlow
 * @returns {Object} { original, optimized, saved }
 */
export function transactionSavings(expenses, optimizedTransactions) {
  // Count original number of debt relationships
  const debtPairs = new Set();
  expenses.forEach((expense) => {
    if (expense.splits) {
      expense.splits.forEach((split) => {
        if (split.userId !== expense.paidBy) {
          debtPairs.add(`${split.userId}->${expense.paidBy}`);
        }
      });
    }
  });

  return {
    original: debtPairs.size,
    optimized: optimizedTransactions.length,
    saved: Math.max(0, debtPairs.size - optimizedTransactions.length),
  };
}
