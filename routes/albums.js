const express = require('express');
const router = express.Router();
const db = require('../db/database'); 

router.get('/', (req, res) => {
    db.all('SELECT * FROM albums ORDER BY created_at DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { title, cover } = req.body;
    db.run('INSERT INTO albums (title, cover) VALUES (?, ?)', [title, cover || '/images/image%2014.png'], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, title, cover });
    });
});

router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { title, cover } = req.body;
    db.run('UPDATE albums SET title = COALESCE(?, title), cover = COALESCE(?, cover) WHERE id = ?', [title, cover, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

router.delete('/:id', (req, res) => {
    db.run('DELETE FROM albums WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

module.exports = router;