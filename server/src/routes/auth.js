import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { authMiddleware, createToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const name = (req.body?.name || '').trim();
    const email = (req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password || '';

    if (name.length < 2) {
      return res.status(400).json({ message: 'Ім’я має бути мінімум 2 символи' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Введіть коректну пошту' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Пароль має бути мінімум 6 символів' });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: 'Така пошта вже зареєстрована' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
    });

    const firstTopics = await prisma.category.findMany({
      take: 2,
      orderBy: { id: 'asc' },
    });
    if (firstTopics.length > 0) {
      await prisma.userTopic.createMany({
        data: firstTopics.map((c) => ({ userId: user.id, categoryId: c.id })),
      });
    }

    const token = createToken(user);
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка сервера при реєстрації' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = (req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password || '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Заповніть пошту та пароль' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Невірний email або пароль' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Невірний email або пароль' });
    }

    const token = createToken(user);
    return res.status(200).json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка сервера при вході' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        topics: {
          include: { category: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }

    return res.json({
      user: { id: user.id, name: user.name, email: user.email },
      topicIds: user.topics.map((t) => t.categoryId),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Помилка завантаження профілю' });
  }
});

export default router;
