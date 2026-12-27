import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        article: {
          include: {
            category: {
              select: { id: true, slug: true, name: true, color: true },
            },
          },
        },
      },
    });

    return res.status(200).json(
      bookmarks.map((item) => ({
        id: item.article.id,
        title: item.article.title,
        summary: item.article.summary,
        sourceName: item.article.sourceName,
        sourceUrl: item.article.sourceUrl,
        readMinutes: item.article.readMinutes,
        publishedAt: item.article.publishedAt,
        category: item.article.category,
        isBookmarked: true,
      }))
    );
  } catch (error) {
    console.error('Bookmarks error:', error);
    return res.status(500).json({ message: 'Не вдалося завантажити закладки' });
  }
});

router.post('/:articleId', requireAuth, async (req, res) => {
  try {
    const articleId = Number(req.params.articleId);
    if (!Number.isInteger(articleId) || articleId <= 0) {
      return res.status(400).json({ message: 'Некоректний ідентифікатор новини' });
    }

    const article = await prisma.article.findUnique({ where: { id: articleId } });
    if (!article) {
      return res.status(404).json({ message: 'Новину не знайдено' });
    }

    await prisma.bookmark.upsert({
      where: {
        userId_articleId: {
          userId: req.user.userId,
          articleId,
        },
      },
      update: {},
      create: {
        userId: req.user.userId,
        articleId,
      },
    });

    return res.status(201).json({ articleId, isBookmarked: true });
  } catch (error) {
    console.error('Add bookmark error:', error);
    return res.status(500).json({ message: 'Не вдалося зберегти закладку' });
  }
});

router.delete('/:articleId', requireAuth, async (req, res) => {
  try {
    const articleId = Number(req.params.articleId);
    if (!Number.isInteger(articleId) || articleId <= 0) {
      return res.status(400).json({ message: 'Некоректний ідентифікатор новини' });
    }

    await prisma.bookmark.deleteMany({
      where: {
        userId: req.user.userId,
        articleId,
      },
    });

    return res.status(200).json({ articleId, isBookmarked: false });
  } catch (error) {
    console.error('Delete bookmark error:', error);
    return res.status(500).json({ message: 'Не вдалося видалити закладку' });
  }
});

export default router;
