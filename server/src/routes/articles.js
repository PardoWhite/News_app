import { Router } from 'express';
import { prisma } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/categories', async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    });

    res.set('Cache-Control', 'public, max-age=60');
    return res.status(200).json(
      categories.map((cat) => ({
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        color: cat.color,
        description: cat.description,
        articleCount: cat._count.articles,
      }))
    );
  } catch (error) {
    console.error('Categories error:', error);
    return res.status(500).json({ message: 'Не вдалося завантажити категорії' });
  }
});

router.get('/articles', optionalAuth, async (req, res) => {
  try {
    const categorySlug =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const sort = req.query.sort === 'oldest' ? 'asc' : 'desc';

    const where = {};
    if (categorySlug && categorySlug !== 'all') {
      where.category = { slug: categorySlug };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
        { sourceName: { contains: search } },
      ];
    }

    const articles = await prisma.article.findMany({
      where,
      orderBy: { publishedAt: sort },
      include: {
        category: {
          select: { id: true, slug: true, name: true, color: true },
        },
      },
    });

    let bookmarkedIds = new Set();
    if (req.user?.userId) {
      const userBookmarks = await prisma.bookmark.findMany({
        where: { userId: req.user.userId },
        select: { articleId: true },
      });
      bookmarkedIds = new Set(userBookmarks.map((b) => b.articleId));
    }

    return res.status(200).json({
      items: articles.map((article) => ({
        id: article.id,
        title: article.title,
        summary: article.summary,
        sourceName: article.sourceName,
        sourceUrl: article.sourceUrl,
        readMinutes: article.readMinutes,
        publishedAt: article.publishedAt,
        category: article.category,
        isBookmarked: bookmarkedIds.has(article.id),
      })),
      total: articles.length,
    });
  } catch (error) {
    console.error('Articles error:', error);
    return res.status(500).json({ message: 'Не вдалося завантажити новини' });
  }
});

router.get('/articles/:id', optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Некоректний ідентифікатор новини' });
    }

    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, slug: true, name: true, color: true },
        },
      },
    });

    if (!article) {
      return res.status(404).json({ message: 'Новину не знайдено' });
    }

    let isBookmarked = false;
    if (req.user?.userId) {
      const existing = await prisma.bookmark.findUnique({
        where: {
          userId_articleId: {
            userId: req.user.userId,
            articleId: article.id,
          },
        },
      });
      isBookmarked = Boolean(existing);
    }

    return res.status(200).json({
      id: article.id,
      title: article.title,
      summary: article.summary,
      content: article.content,
      sourceName: article.sourceName,
      sourceUrl: article.sourceUrl,
      readMinutes: article.readMinutes,
      publishedAt: article.publishedAt,
      category: article.category,
      isBookmarked,
    });
  } catch (error) {
    console.error('Article detail error:', error);
    return res.status(500).json({ message: 'Не вдалося завантажити новину' });
  }
});

export default router;
