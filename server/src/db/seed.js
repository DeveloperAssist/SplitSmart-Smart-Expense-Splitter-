import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { initDatabase, sqlite } from './index.js';

async function seed() {
  await initDatabase();

  console.log('Seeding database...\n');

  // Clear existing data
  sqlite.exec('DELETE FROM expense_splits');
  sqlite.exec('DELETE FROM expenses');
  sqlite.exec('DELETE FROM settlements');
  sqlite.exec('DELETE FROM group_members');
  sqlite.exec('DELETE FROM groups');
  sqlite.exec('DELETE FROM users');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create users
  const userRows = [
    { name: 'Rahul Sharma', email: 'rahul@example.com', upiId: 'rahul@okicici' },
    { name: 'Priya Patel', email: 'priya@example.com', upiId: 'priya@ybl' },
    { name: 'Amit Kumar', email: 'amit@example.com', upiId: 'amit@paytm' },
    { name: 'Neha Gupta', email: 'neha@example.com', upiId: 'neha@okaxis' },
    { name: 'Vikram Singh', email: 'vikram@example.com', upiId: 'vikram@upi' },
  ];

  for (const user of userRows) {
    sqlite
      .prepare('INSERT INTO users (name, email, password, upi_id) VALUES (?, ?, ?, ?)')
      .run(user.name, user.email, hashedPassword, user.upiId);
  }
  console.log(`Created ${userRows.length} users`);

  // Create groups
  const groupRows = [
    { name: 'Goa Trip 2026', description: 'Beach vacation with friends', createdBy: 1 },
    { name: 'Flat Expenses', description: 'Monthly shared apartment expenses', createdBy: 1 },
    { name: 'Office Lunch Group', description: 'Daily lunch splitting', createdBy: 2 },
  ];

  for (const group of groupRows) {
    sqlite
      .prepare('INSERT INTO groups (name, description, created_by) VALUES (?, ?, ?)')
      .run(group.name, group.description, group.createdBy);
  }
  console.log(`Created ${groupRows.length} groups`);

  // Add members to groups
  const memberRows = [
    // Goa Trip - all 5 members
    { groupId: 1, userId: 1 }, { groupId: 1, userId: 2 },
    { groupId: 1, userId: 3 }, { groupId: 1, userId: 4 },
    { groupId: 1, userId: 5 },
    // Flat Expenses - 3 members
    { groupId: 2, userId: 1 }, { groupId: 2, userId: 3 },
    { groupId: 2, userId: 4 },
    // Office Lunch - 4 members
    { groupId: 3, userId: 2 }, { groupId: 3, userId: 3 },
    { groupId: 3, userId: 4 }, { groupId: 3, userId: 5 },
  ];

  for (const member of memberRows) {
    sqlite
      .prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)')
      .run(member.groupId, member.userId);
  }
  console.log(`Added ${memberRows.length} group memberships`);

  // Expenses
  const allExpenses = [
    // Goa Trip
    { groupId: 1, paidBy: 1, amount: 15000, description: 'Flight tickets booking', category: 'travel', splitType: 'equal', date: '2026-01-15' },
    { groupId: 1, paidBy: 2, amount: 8000, description: 'Hotel booking advance', category: 'rent', splitType: 'equal', date: '2026-01-16' },
    { groupId: 1, paidBy: 3, amount: 3500, description: 'Dinner at Thalassa', category: 'food', splitType: 'equal', date: '2026-01-20' },
    { groupId: 1, paidBy: 1, amount: 2000, description: 'Water sports', category: 'entertainment', splitType: 'equal', date: '2026-01-21' },
    { groupId: 1, paidBy: 4, amount: 1800, description: 'Cab from airport', category: 'travel', splitType: 'equal', date: '2026-01-20' },
    { groupId: 1, paidBy: 5, amount: 4500, description: 'Beach shack lunch', category: 'food', splitType: 'equal', date: '2026-01-21' },
    { groupId: 1, paidBy: 2, amount: 1200, description: 'Souvenirs', category: 'shopping', splitType: 'equal', date: '2026-01-22' },
    // Flat
    { groupId: 2, paidBy: 1, amount: 30000, description: 'Monthly rent - January', category: 'rent', splitType: 'equal', date: '2026-01-01' },
    { groupId: 2, paidBy: 3, amount: 3500, description: 'Electricity bill', category: 'utilities', splitType: 'equal', date: '2026-01-05' },
    { groupId: 2, paidBy: 4, amount: 1200, description: 'WiFi bill', category: 'utilities', splitType: 'equal', date: '2026-01-05' },
    { groupId: 2, paidBy: 1, amount: 5000, description: 'Groceries', category: 'food', splitType: 'equal', date: '2026-01-10' },
    { groupId: 2, paidBy: 3, amount: 800, description: 'Gas cylinder', category: 'utilities', splitType: 'equal', date: '2026-01-15' },
    { groupId: 2, paidBy: 1, amount: 30000, description: 'Monthly rent - February', category: 'rent', splitType: 'equal', date: '2026-02-01' },
    { groupId: 2, paidBy: 4, amount: 4200, description: 'Electricity bill Feb', category: 'utilities', splitType: 'equal', date: '2026-02-05' },
    // Office Lunch
    { groupId: 3, paidBy: 2, amount: 1600, description: 'Biryani Paradise', category: 'food', splitType: 'equal', date: '2026-02-10' },
    { groupId: 3, paidBy: 3, amount: 1200, description: 'Dominos Pizza', category: 'food', splitType: 'equal', date: '2026-02-11' },
    { groupId: 3, paidBy: 4, amount: 800, description: 'Chai & Samosa', category: 'food', splitType: 'equal', date: '2026-02-12' },
    { groupId: 3, paidBy: 5, amount: 2000, description: 'Haldiram Thali', category: 'food', splitType: 'equal', date: '2026-02-13' },
    { groupId: 3, paidBy: 2, amount: 1400, description: 'Chinese takeaway', category: 'food', splitType: 'equal', date: '2026-02-14' },
  ];

  for (const expense of allExpenses) {
    const result = sqlite
      .prepare(
        'INSERT INTO expenses (group_id, paid_by, amount, description, category, split_type, date) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(expense.groupId, expense.paidBy, expense.amount, expense.description, expense.category, expense.splitType, expense.date);

    const expenseId = result.lastInsertRowid;

    const members = sqlite
      .prepare('SELECT user_id FROM group_members WHERE group_id = ?')
      .all(expense.groupId);

    const perPerson = Math.round((expense.amount / members.length) * 100) / 100;

    for (const member of members) {
      sqlite
        .prepare('INSERT INTO expense_splits (expense_id, user_id, amount, is_paid) VALUES (?, ?, ?, 0)')
        .run(expenseId, member.user_id, perPerson);
    }
  }

  console.log(`Created ${allExpenses.length} expenses with splits`);

  console.log('\nSeed completed successfully!');
  console.log('\nDemo login credentials:');
  console.log('  Email: rahul@example.com');
  console.log('  Password: password123');
  console.log('\nAll users have password: password123');

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
