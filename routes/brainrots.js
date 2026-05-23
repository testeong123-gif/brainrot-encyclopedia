const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { rarity } = req.query;
  let brainrots;
  if (rarity && rarity !== 'all') {
    brainrots = db.prepare('SELECT * FROM brainrots WHERE rarity = ? ORDER BY id').all(rarity);
  } else {
    brainrots = db.prepare('SELECT * FROM brainrots ORDER BY id').all();
  }
  res.json({ brainrots });
});

router.get('/rarities', (req, res) => {
  const rarities = db.prepare(`
    SELECT rarity, COUNT(*) as count FROM brainrots GROUP BY rarity
    ORDER BY
      CASE rarity
        WHEN 'Common' THEN 1 WHEN 'Rare' THEN 2 WHEN 'Epic' THEN 3
        WHEN 'Legendary' THEN 4 WHEN 'Mythic' THEN 5 WHEN 'Godly' THEN 6
        WHEN 'Secret' THEN 7 WHEN 'Divine' THEN 8 WHEN 'Hacked' THEN 9
        WHEN 'OG' THEN 10 WHEN 'Celestial' THEN 11 WHEN 'Eternal' THEN 12
        WHEN 'Exclusive' THEN 13
      END
  `).all();
  res.json({ rarities });
});

router.get('/:id', (req, res) => {
  const brainrot = db.prepare('SELECT * FROM brainrots WHERE id = ?').get(req.params.id);
  if (!brainrot) return res.status(404).json({ error: 'Brainrot não encontrado' });
  res.json({ brainrot });
});

module.exports = router;