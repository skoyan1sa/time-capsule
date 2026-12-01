const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const albumsRouter = require('./routes/albums');
const diaryRouter = require('./routes/diary');
const capsulesRouter = require('./routes/capsules');
const moodsRouter = require('./routes/moods');
const authRouter = require('./routes/auth'); // НОВОЕ

app.use('/api/albums', albumsRouter);
app.use('/api/diary', diaryRouter);
app.use('/api/capsules', capsulesRouter);
app.use('/api/moods', moodsRouter);
app.use('/api/auth', authRouter); // НОВОЕ

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});