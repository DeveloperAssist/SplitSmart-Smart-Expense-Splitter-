import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';

const DB_FILE = process.env.DB_FILE || './data/expense_splitter.db';

// Ensure the directory exists
const dir = dirname(DB_FILE);
if (!existsSync(dir)) {
  mkdirSync(dir, { recursive: true });
}

let rawDb = null;

/**
 * Wrapper around sql.js that mimics better-sqlite3 API
 * so route files can use sqlite.prepare(sql).get(...) / .all(...) / .run(...)
 */
const sqlite = {
  prepare(sql) {
    return {
      get(...params) {
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        if (stmt.step()) {
          const result = stmt.getAsObject();
          stmt.free();
          return result;
        }
        stmt.free();
        return undefined;
      },
      all(...params) {
        const results = [];
        const stmt = rawDb.prepare(sql);
        if (params.length > 0) stmt.bind(params);
        while (stmt.step()) {
          results.push(stmt.getAsObject());
        }
        stmt.free();
        return results;
      },
      run(...params) {
        rawDb.run(sql, params);
        save();
        const rowId = rawDb.exec('SELECT last_insert_rowid()');
        return {
          lastInsertRowid: rowId[0]?.values[0]?.[0] ?? 0,
        };
      },
    };
  },
  exec(sql) {
    rawDb.exec(sql);
    save();
  },
  pragma(_str) {
    // sql.js doesn't support all pragmas; silently ignore
  },
};

function save() {
  if (rawDb) {
    const data = rawDb.export();
    const buffer = Buffer.from(data);
    writeFileSync(DB_FILE, buffer);
  }
}

/**
 * Initialize the database. Must be called before using sqlite.
 */
export async function initDatabase() {
  const SQL = await initSqlJs();

  if (existsSync(DB_FILE)) {
    const fileBuffer = readFileSync(DB_FILE);
    rawDb = new SQL.Database(fileBuffer);
  } else {
    rawDb = new SQL.Database();
  }

  // Create tables
  rawDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      upi_id TEXT,
      avatar TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS group_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      joined_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      paid_by INTEGER NOT NULL REFERENCES users(id),
      amount REAL NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'other',
      split_type TEXT NOT NULL DEFAULT 'equal',
      date TEXT NOT NULL DEFAULT (date('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS expense_splits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      expense_id INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      amount REAL NOT NULL,
      is_paid INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settlements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      payer_id INTEGER NOT NULL REFERENCES users(id),
      payee_id INTEGER NOT NULL REFERENCES users(id),
      amount REAL NOT NULL,
      is_settled INTEGER DEFAULT 0,
      settled_at TEXT
    );
  `);

  save();
  console.log('  Database initialized (sql.js - pure JavaScript SQLite)');
}

export { sqlite };
export default sqlite;
