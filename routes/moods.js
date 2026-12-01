const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.get('/', (req, res) => {
    db.all('SELECT * FROM moods ORDER BY date DESC LIMIT 7', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { date, mood } = req.body;
    db.run('INSERT INTO moods (date, mood) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET mood = excluded.mood', [date, mood], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

module.exports = router;