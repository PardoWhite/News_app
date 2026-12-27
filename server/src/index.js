import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import articlesRoutes from './routes/articles.js';
import feedRoutes from './routes/feed.js';
import bookmarksRoutes from './routes/bookmarks.js';

const app = express();
const port = Number(process.env.PORT) || 4000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: clientUrl,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'news-aggregator-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', articlesRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/bookmarks', bookmarksRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'Маршрут не знайдено' });
});

app.listen(port, () => {
  console.log(`Сервер запущено на http://localhost:${port}`);
});
