/**
 * Min Cash Flow Algorithm - Server Side
 *
 * Minimizes the number of transactions needed to settle all debts in a group.
 * This is the same algorithm as the client-side version but used for
 * computing settlements on the server for persistence.
 *
 * Algorithm:
 * 1. Calculate net balance for each person
 * 2. Separate into creditors (owed money) and debtors (owe money)
 * 3. Sort both by amount (descending)
 * 4. Greedily match largest debtor with largest creditor
 * 5. Transfer min(debtorAmount, creditorAmount)
 * 6. Repeat until all settled
 */

/**
 * Calculate net balances from expenses and their splits
 * @param {Array} expensesWithSplits - Expenses with their splits
 * @param {Array} memberIds - Array of member user IDs
 * @returns {Object} userId -> net balance
 */
export function calculateNetBalances(expensesWithSplits, memberIds) {
  const balances = {};

  // Initialize all balances to 0
  memberIds.forEach((id) => {
    balances[id] = 0;
  });

  expensesWithSplits.forEach((expense) => {
    const payerId = expense.paidBy;

    if (expense.splits && expense.splits.length > 0) {
      expense.splits.forEach((split) => {
        if (split.userId !== payerId) {
          // Payer gains credit
          balances[payerId] = (balances[payerId] || 0) + split.amount;
          // Split person owes
          balances[split.userId] = (balances[split.userId] || 0) - split.amount;
        }
      });
    }
  });

  return balances;
}

/**
 * Run the min cash flow algorithm on net balances
 * @param {Object} balances - userId -> net balance
 * @param {Object} userMap - userId -> { name, upiId, email }
 * @returns {Array} Optimized transactions
 */
export function minCashFlow(balances, userMap = {}) {
  const transactions = [];

  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, balance]) => {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded > 0.01) {
      creditors.push({ userId: parseInt(userId), amount: rounded });
    } else if (rounded < -0.01) {
      debtors.push({ userId: parseInt(userId), amount: Math.abs(rounded) });
    }
  });

  // Sort descending by amount
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const transferAmount = Math.min(creditor.amount, debtor.amount);
    const roundedTransfer = Math.round(transferAmount * 100) / 100;

    if (roundedTransfer > 0.01) {
      const fromInfo = userMap[debtor.userId] || {};
      const toInfo = userMap[creditor.userId] || {};

      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: roundedTransfer,
        fromName: fromInfo.name || `User ${debtor.userId}`,
        toName: toInfo.name || `User ${creditor.userId}`,
        toUpiId: toInfo.upiId || null,
      });
    }

    creditor.amount -= transferAmount;
    debtor.amount -= transferAmount;

    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }

  return transactions;
}

/**
 * Full settlement calculation
 * @param {Array} expensesWithSplits
 * @param {Array} members - Array of { id, name, upiId }
 * @returns {Array} Optimized transactions
 */
export function calculateSettlements(expensesWithSplits, members) {
  const memberIds = members.map((m) => m.id);
  const balances = calculateNetBalances(expensesWithSplits, memberIds);

  const userMap = {};
  members.forEach((m) => {
    userMap[m.id] = { name: m.name, upiId: m.upiId || null, email: m.email };
  });

  return minCashFlow(balances, userMap);
}
