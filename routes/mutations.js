const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const normal = db.prepare('SELECT * FROM mutations WHERE type = ? ORDER BY multiplier ASC').all('normal');
  const event = db.prepare('SELECT * FROM mutations WHERE type = ? ORDER BY id').all('event');
  res.json({ normal, event });
});

module.exports = router;