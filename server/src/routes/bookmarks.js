import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const list = await prisma.bookmark.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        article: {
          include: { category: true },
        },
      },
    });

    return res.json(
      list.map((b) => ({
        id: b.article.id,
        title: b.article.title,
        summary: b.article.summary,
        sourceName: b.article.sourceName,
        sourceUrl: b.article.sourceUrl,
        readMinutes: b.article.readMinutes,
        publishedAt: b.article.publishedAt,
        category: b.article.category,
        isBookmarked: true,
      }))
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка завантаження закладок' });
  }
});

router.post('/:articleId', authMiddleware, async (req, res) => {
  try {
    const articleId = Number(req.params.articleId);
    if (!articleId || Number.isNaN(articleId)) {
      return res.status(400).json({ message: 'Невірний id новини' });
    }

    const article = await prisma.article.findUnique({ where: { id: articleId } });
    if (!article) {
      return res.status(404).json({ message: 'Новину не знайдено' });
    }

    await prisma.bookmark.upsert({
      where: {
        userId_articleId: { userId: req.user.userId, articleId },
      },
      update: {},
      create: { userId: req.user.userId, articleId },
    });

    return res.status(201).json({ articleId, isBookmarked: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Не вдалося додати закладку' });
  }
});

router.delete('/:articleId', authMiddleware, async (req, res) => {
  try {
    const articleId = Number(req.params.articleId);
    if (!articleId || Number.isNaN(articleId)) {
      return res.status(400).json({ message: 'Невірний id новини' });
    }

    await prisma.bookmark.deleteMany({
      where: { userId: req.user.userId, articleId },
    });

    return res.json({ articleId, isBookmarked: false });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Не вдалося видалити закладку' });
  }
});

export default router;
