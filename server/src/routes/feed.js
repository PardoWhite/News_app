import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const userTopics = await prisma.userTopic.findMany({
      where: { userId: req.user.userId },
      include: {
        category: {
          select: { id: true, slug: true, name: true, color: true },
        },
      },
    });

    const categoryIds = userTopics.map((t) => t.categoryId);

    if (categoryIds.length === 0) {
      return res.status(200).json({
        items: [],
        subscribedCategories: [],
      });
    }

    const where = {
      categoryId: { in: categoryIds },
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
      ];
    }

    const articles = await prisma.article.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      include: {
        category: {
          select: { id: true, slug: true, name: true, color: true },
        },
      },
    });

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.userId },
      select: { articleId: true },
    });
    const bookmarkedIds = new Set(bookmarks.map((b) => b.articleId));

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
      subscribedCategories: userTopics.map((t) => t.category),
    });
  } catch (error) {
    console.error('Personal feed error:', error);
    return res.status(500).json({ message: 'Не вдалося завантажити персональну стрічку' });
  }
});

router.put('/topics', requireAuth, async (req, res) => {
  try {
    const rawIds = req.body?.categoryIds;
    if (!Array.isArray(rawIds)) {
      return res.status(400).json({ message: 'Поле categoryIds має бути масивом' });
    }

    const categoryIds = [
      ...new Set(rawIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)),
    ];

    const validCategories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, slug: true, name: true, color: true },
    });

    await prisma.$transaction([
      prisma.userTopic.deleteMany({
        where: { userId: req.user.userId },
      }),
      ...(validCategories.length > 0
        ? [
            prisma.userTopic.createMany({
              data: validCategories.map((cat) => ({
                userId: req.user.userId,
                categoryId: cat.id,
              })),
            }),
          ]
        : []),
    ]);

    return res.status(200).json({
      topicIds: validCategories.map((c) => c.id),
      topics: validCategories,
    });
  } catch (error) {
    console.error('Update topics error:', error);
    return res.status(500).json({ message: 'Не вдалося оновити підписки на теми' });
  }
});

export default router;
