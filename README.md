# СтрічкаНовин — вебзастосунок-агрегатор новин

Курсовий проєкт з дисципліни веброзробки.  
**Тема предметної області:** вебзастосунок — агрегатор новин із тематичною фільтрацією та персональною стрічкою.  
**Теоретичне питання:** протокол HTTP у вебзастосунках.

## Основні можливості
- Перегляд загальної стрічки новин із пошуком за ключовими словами та сортуванням (новіші / старіші).
- Тематична фільтрація за категоріями (`Технології`, `Наука`, `Кібербезпека`, `Економіка`, `Культура`, `Спорт`).
- Детальна сторінка кожної новини з переходом на першоджерело.
- Реєстрація та вхід користувачів (JWT + хешування паролів `bcryptjs`).
- Персональна стрічка новин за вибраними користувачем темами.
- Збереження новин у закладки та керування ними.

## Використаний стек технологій

### Клієнт (`client/`)
- **Vite** + **React 18** (лише функційні компоненти та хуки)
- **TypeScript** у режимі `strict`
- **React Router v6** для клієнтської маршрутизації
- **Fetch API** (`src/api/http.ts`) з типізованою обробкою HTTP-статусів та заголовка `Authorization: Bearer <token>`
- **CSS Modules** (`*.module.css`) — обрано через ізоляцію стилів на рівні компонентів без додаткового навантаження на бандл і високу швидкість рендерингу
- **Context API + useState** (`AuthContext`) — достатнє та просте рішення для збереження стану авторизації й обраних тем користувача
- **ESLint** для перевірки якості коду

### Сервер (`server/`)
- **Node.js** + **Express**
- **SQLite** + **Prisma ORM** (схема та міграції в `server/prisma/`)
- **JWT (`jsonwebtoken`)** + **bcryptjs**
- Конфігурація через змінні оточення `.env` (поза Git)

## Структура проєкту

```text
news_app/
├── client/                 # Фронтенд на Vite + React + TypeScript
│   ├── src/
│   │   ├── api/            # Робота з HTTP-запитами (fetch)
│   │   ├── components/     # Layout, NewsCard, CategoryFilter
│   │   ├── context/        # AuthContext (JWT, профіль, теми)
│   │   ├── pages/          # Сторінки застосунку
│   │   └── types/          # TypeScript-інтерфейси
│   └── .env.example
├── server/                 # Бекенд на Node.js + Express + Prisma
│   ├── prisma/
│   │   ├── migrations/     # SQL-міграції БД
│   │   ├── schema.prisma   # Схема таблиць
│   │   └── seed.js         # Початкове наповнення новин і категорій
│   ├── src/
│   │   ├── middleware/     # Перевірка JWT-токена
│   │   └── routes/         # auth, articles, feed, bookmarks
│   └── .env.example
├── .gitignore
└── README.md
```

## Локальний запуск

### 1. Запуск серверної частини
```bash
cd server
npm install
copy .env.example .env
npx prisma migrate dev
npm run prisma:seed
npm run dev
```
Сервер запуститься на `http://localhost:4000`.

### 2. Запуск клієнтської частини
У новому терміналі:
```bash
cd client
npm install
copy .env.example .env
npm run dev
```
Клієнт відкриється на `http://localhost:5173`.

### Тестовий акаунт
Після виконання `npm run prisma:seed` створюється готовий користувач для перевірки персональної стрічки:
- **Email:** `student@college.ua`
- **Пароль:** `student1234`

## Перевірка якості коду та збірки
```bash
cd client
npm run lint
npm run build
```

## Основні HTTP-ендпоінти API
- `GET /api/health` — перевірка стану сервера (`200 OK`)
- `GET /api/categories` — перелік тематичних категорій (`200 OK`, `Cache-Control: public, max-age=60`)
- `GET /api/articles?category=&search=&sort=` — отримання та фільтрація новин (`200 OK`)
- `GET /api/articles/:id` — повний текст новини (`200 OK` / `404 Not Found`)
- `POST /api/auth/register` — реєстрація (`201 Created` / `409 Conflict`)
- `POST /api/auth/login` — вхід (`200 OK` / `401 Unauthorized`)
- `GET /api/auth/me` — поточний користувач (`200 OK` / `401 Unauthorized`)
- `GET /api/feed` — персональна стрічка за підписками (`200 OK`)
- `PUT /api/feed/topics` — оновлення улюблених тем (`200 OK`)
- `GET /api/bookmarks`, `POST /api/bookmarks/:articleId`, `DELETE /api/bookmarks/:articleId` — керування закладками

## Посилання для здачі (заповнити після деплою)
- **Репозиторій GitHub:** `<додати посилання>`
- **Розгорнутий клієнт (Vercel / Netlify):** `<додати посилання>`
- **Розгорнутий сервер (Render / Railway):** `<додати посилання>`
