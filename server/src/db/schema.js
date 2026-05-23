import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Users table
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  upiId: text('upi_id'),
  avatar: text('avatar'),
  createdAt: text('created_at')
    .default(sql`(datetime('now'))`)
    .notNull(),
});

// Groups table
export const groups = sqliteTable('groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  createdBy: integer('created_by')
    .references(() => users.id)
    .notNull(),
  createdAt: text('created_at')
    .default(sql`(datetime('now'))`)
    .notNull(),
});

// Group Members table
export const groupMembers = sqliteTable('group_members', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  groupId: integer('group_id')
    .references(() => groups.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  joinedAt: text('joined_at')
    .default(sql`(datetime('now'))`)
    .notNull(),
});

// Expenses table
export const expenses = sqliteTable('expenses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  groupId: integer('group_id')
    .references(() => groups.id, { onDelete: 'cascade' })
    .notNull(),
  paidBy: integer('paid_by')
    .references(() => users.id)
    .notNull(),
  amount: real('amount').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull().default('other'),
  splitType: text('split_type').notNull().default('equal'),
  date: text('date')
    .default(sql`(date('now'))`)
    .notNull(),
  createdAt: text('created_at')
    .default(sql`(datetime('now'))`)
    .notNull(),
});

// Expense Splits table
export const expenseSplits = sqliteTable('expense_splits', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  expenseId: integer('expense_id')
    .references(() => expenses.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  amount: real('amount').notNull(),
  isPaid: integer('is_paid', { mode: 'boolean' }).default(false),
});

// Settlements table
export const settlements = sqliteTable('settlements', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  groupId: integer('group_id')
    .references(() => groups.id, { onDelete: 'cascade' })
    .notNull(),
  payerId: integer('payer_id')
    .references(() => users.id)
    .notNull(),
  payeeId: integer('payee_id')
    .references(() => users.id)
    .notNull(),
  amount: real('amount').notNull(),
  isSettled: integer('is_settled', { mode: 'boolean' }).default(false),
  settledAt: text('settled_at'),
});
