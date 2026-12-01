const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Ошибка подключения:', err.message);
    else {
        console.log('Подключено к базе данных SQLite');
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        db.run("PRAGMA encoding = 'UTF-8'");

        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password_hash TEXT,
            name TEXT,
            avatar TEXT, -- <--- ДОБАВИЛИ ЭТО
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS albums (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            title TEXT NOT NULL,
            cover TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS album_pages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            album_id INTEGER,
            page_index INTEGER,
            content TEXT,
            FOREIGN KEY(album_id) REFERENCES albums(id) ON DELETE CASCADE,
            UNIQUE(album_id, page_index)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS diary_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            date TEXT NOT NULL,
            mood TEXT,
            text TEXT,
            photos TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS capsules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            title TEXT NOT NULL,
            message TEXT,
            open_date TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS moods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            date TEXT UNIQUE,
            mood TEXT
        )`);

        console.log('Все таблицы проверены/созданы.');
    });
}

module.exports = db;