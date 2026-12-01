const express = require('express');
const router = express.Router();
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// ПОЛУЧИТЬ ЗАПИСИ
router.get('/', (req, res) => {
    db.all('SELECT * FROM diary_entries WHERE user_id = ? ORDER BY date DESC', [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        rows.forEach(row => { 
            if (row.photos) {
                try { row.photos = JSON.parse(row.photos); } catch(e) { row.photos = []; }
            } else {
                row.photos = [];
            }
        });
        res.json(rows);
    });
});

// СОХРАНИТЬ ИЛИ ОБНОВИТЬ ЗАПИСЬ
router.post('/', (req, res) => {
    const { date, mood, text, photos } = req.body;
    const photosStr = JSON.stringify(photos || []);
    
    db.get('SELECT id FROM diary_entries WHERE date = ? AND user_id = ?', [date, req.userId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (row) {
            // ОБНОВЛЯЕМ
            db.run('UPDATE diary_entries SET mood = ?, text = ?, photos = ? WHERE id = ?', 
                [mood, text, photosStr, row.id], 
                function(err) {
                    if (err) {
                        console.error("ОШИБКА БД:", err.message);
                        return res.status(500).json({ error: err.message });
                    }
                    res.json({ success: true, id: row.id });
                });
        } else {
            // СОЗДАЕМ
            db.run('INSERT INTO diary_entries (user_id, date, mood, text, photos) VALUES (?, ?, ?, ?, ?)', 
                [req.userId, date, mood, text, photosStr], 
                function(err) {
                    if (err) {
                        console.error("ОШИБКА БД:", err.message);
                        return res.status(500).json({ error: err.message });
                    }
                    res.json({ success: true, id: this.lastID });
                });
        }
    });
});

module.exports = router;