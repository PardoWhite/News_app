import { Router } from 'express';
import { prisma } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/categories', async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: { select: { articles: true } },
      },
    });

    res.set('Cache-Control', 'public, max-age=60');
    return res.json(
      categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        color: c.color,
        description: c.description,
        articleCount: c._count.articles,
      }))
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Не вдалося отримати категорії' });
  }
});

router.get('/articles', optionalAuth, async (req, res) => {
  try {
    const category = (req.query.category || '').toString().trim();
    const search = (req.query.search || '').toString().trim();
    const sort = req.query.sort === 'oldest' ? 'asc' : 'desc';

    const where = {};
    if (category && category !== 'all') {
      where.category = { slug: category };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
        { sourceName: { contains: search } },
      ];
    }

    const list = await prisma.article.findMany({
      where,
      orderBy: { publishedAt: sort },
      include: { category: true },
    });

    let savedIds = new Set();
    if (req.user?.userId) {
      const bookmarks = await prisma.bookmark.findMany({
        where: { userId: req.user.userId },
      });
      savedIds = new Set(bookmarks.map((b) => b.articleId));
    }

    return res.json({
      items: list.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        readMinutes: item.readMinutes,
        publishedAt: item.publishedAt,
        category: item.category,
        isBookmarked: savedIds.has(item.id),
      })),
      total: list.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Не вдалося завантажити новини' });
  }
});

router.get('/articles/:id', optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      return res.status(400).json({ message: 'Невірний id новини' });
    }

    const article = await prisma.article.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!article) {
      return res.status(404).json({ message: 'Новину не знайдено' });
    }

    let isBookmarked = false;
    if (req.user?.userId) {
      const found = await prisma.bookmark.findUnique({
        where: {
          userId_articleId: {
            userId: req.user.userId,
            articleId: article.id,
          },
        },
      });
      isBookmarked = Boolean(found);
    }

    return res.json({
      ...article,
      isBookmarked,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка завантаження новини' });
  }
});

export default router;
