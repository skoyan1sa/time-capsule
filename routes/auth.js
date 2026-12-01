const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = 'super_secret_key_for_time_capsule';

// 1. РЕГИСТРАЦИЯ
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Заполни все поля' });
    }

    try {
        db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            if (user) return res.status(400).json({ error: 'Этот email уже занят' });

            const hashedPassword = await bcrypt.hash(password, 10);

            db.run('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', 
                [name, email, hashedPassword], 
                function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    const token = jwt.sign({ id: this.lastID }, JWT_SECRET, { expiresIn: '7d' });
                    res.json({ token, user: { id: this.lastID, name, email } });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// 2. ВХОД
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'Неверный email или пароль' });

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(400).json({ error: 'Неверный email или пароль' });

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    });
});
// 3. ПОЛУЧИТЬ ДАННЫЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
router.get('/me', require('../middleware/auth'), (req, res) => {
    db.get('SELECT id, name, email, avatar FROM users WHERE id = ?', [req.userId], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
        res.json(user);
    });
});

// 4. ОБНОВИТЬ ПРОФИЛЬ (имя и аватар)
router.put('/me', require('../middleware/auth'), (req, res) => {
    const { name, avatar } = req.body;
    db.run(
        'UPDATE users SET name = COALESCE(?, name), avatar = COALESCE(?, avatar) WHERE id = ?',
        [name, avatar, req.userId],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});
// 3. ПОЛУЧИТЬ ДАННЫЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ (Имя и Аватар)
router.get('/me', require('../middleware/auth'), (req, res) => {
    db.get('SELECT id, name, email, avatar FROM users WHERE id = ?', [req.userId], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
        res.json(user);
    });
});

module.exports = router;