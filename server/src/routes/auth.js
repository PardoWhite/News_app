import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      return res.status(400).json({ message: 'Ім’я має містити щонайменше 2 символи' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Введіть коректну електронну пошту' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Пароль має містити щонайменше 6 символів' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Користувач із такою поштою вже існує' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    // За замовчуванням підписуємо нового користувача на перші 2 теми
    const defaultCategories = await prisma.category.findMany({
      take: 2,
      orderBy: { id: 'asc' },
    });
    if (defaultCategories.length > 0) {
      await prisma.userTopic.createMany({
        data: defaultCategories.map((cat) => ({
          userId: user.id,
          categoryId: cat.id,
        })),
      });
    }

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Внутрішня помилка сервера' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Введіть пошту та пароль' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Невірна пошта або пароль' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Невірна пошта або пароль' });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Внутрішня помилка сервера' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        topics: {
          select: {
            categoryId: true,
            category: {
              select: { id: true, slug: true, name: true, color: true },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      topicIds: user.topics.map((t) => t.categoryId),
      topics: user.topics.map((t) => t.category),
    });
  } catch (error) {
    console.error('Me error:', error);
    return res.status(500).json({ message: 'Помилка отримання профілю' });
  }
});

export default router;
