const jwt = require('jsonwebtoken');
const JWT_SECRET = 'super_secret_key_for_time_capsule';

module.exports = (req, res, next) => {
    // Берем токен из заголовка Authorization (который мы будем отправлять с фронтенда)
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ error: 'Нет доступа. Войдите в аккаунт.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.id; // Записываем ID пользователя в запрос
        next(); // Пропускаем дальше
    } catch (error) {
        res.status(401).json({ error: 'Неверный токен.' });
    }
};