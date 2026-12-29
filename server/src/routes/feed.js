import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const userTopics = await prisma.userTopic.findMany({
      where: { userId: req.user.userId },
      include: { category: true },
    });

    const ids = userTopics.map((t) => t.categoryId);
    if (ids.length === 0) {
      return res.json({ items: [], subscribedCategories: [] });
    }

    const articles = await prisma.article.findMany({
      where: { categoryId: { in: ids } },
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    });

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.userId },
    });
    const savedIds = new Set(bookmarks.map((b) => b.articleId));

    return res.json({
      items: articles.map((a) => ({
        id: a.id,
        title: a.title,
        summary: a.summary,
        sourceName: a.sourceName,
        sourceUrl: a.sourceUrl,
        readMinutes: a.readMinutes,
        publishedAt: a.publishedAt,
        category: a.category,
        isBookmarked: savedIds.has(a.id),
      })),
      subscribedCategories: userTopics.map((t) => t.category),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка завантаження стрічки' });
  }
});

router.put('/topics', authMiddleware, async (req, res) => {
  try {
    const rawIds = req.body?.categoryIds;
    if (!Array.isArray(rawIds)) {
      return res.status(400).json({ message: 'Очікується масив categoryIds' });
    }

    const categoryIds = rawIds.map(Number).filter((n) => n > 0);

    await prisma.userTopic.deleteMany({
      where: { userId: req.user.userId },
    });

    if (categoryIds.length > 0) {
      await prisma.userTopic.createMany({
        data: categoryIds.map((categoryId) => ({
          userId: req.user.userId,
          categoryId,
        })),
      });
    }

    return res.json({ topicIds: categoryIds });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Не вдалося зберегти теми' });
  }
});

export default router;
