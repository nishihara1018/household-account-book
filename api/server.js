const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/expenses', (req, res) => {
  const { paid_by } = req.query;

  if (paid_by) {
    if (paid_by !== 'me' && paid_by !== 'partner') {
      return res.status(400).json({
        error: 'paid_by は "me" または "partner" のみ指定できます'
      });
    }

    db.getExpensesByPaidBy(paid_by, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'データベースエラー' });
      }
      res.json(rows);
    });
  } else {
    db.getAllExpenses((err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'データベースエラー' });
      }
      res.json(rows);
    });
  }
});

app.post('/expenses', (req, res) => {
  const { amount, description, paid_by } = req.body;

  if (!amount || !description || !paid_by) {
    return res.status(400).json({
      error: 'amount, description, paid_by は全て必須です'
    });
  }

  if (paid_by !== 'me' && paid_by !== 'partner') {
    return res.status(400).json({
      error: 'paid_by は "me" または "partner" のみ指定できます'
    });
  }

  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({
      error: 'amount は正の数値である必要があります'
    });
  }

  db.addExpense(amount, description, paid_by, function(err) {
    if (err) {
      return res.status(500).json({ error: 'データベースエラー' });
    }
    res.status(201).json({
      id: this.lastID,
      message: '支出を追加しました'
    });
  });
});

app.listen(PORT, () => {
  console.log(`家計簿API サーバー起動: http://localhost:${PORT}`);
});
