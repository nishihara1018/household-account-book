const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./expenses.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      description TEXT NOT NULL,
      paid_by TEXT NOT NULL CHECK(paid_by IN ('me', 'partner')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function getAllExpenses(callback) {
  db.all('SELECT * FROM expenses ORDER BY created_at DESC', [], callback);
}

function getExpensesByPaidBy(paidBy, callback) {
  db.all(
    'SELECT * FROM expenses WHERE paid_by = ? ORDER BY created_at DESC',
    [paidBy],
    callback
  );
}

function addExpense(amount, description, paidBy, callback) {
  db.run(
    'INSERT INTO expenses (amount, description, paid_by) VALUES (?, ?, ?)',
    [amount, description, paidBy],
    callback
  );
}

module.exports = {
  getAllExpenses,
  getExpensesByPaidBy,
  addExpense
};
