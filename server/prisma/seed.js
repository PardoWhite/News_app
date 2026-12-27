import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categoriesData = [
  {
    slug: 'tech',
    name: 'Технології',
    color: '#5B4BDB',
    description: 'Веброзробка, штучний інтелект, програмне забезпечення та гаджети.',
  },
  {
    slug: 'science',
    name: 'Наука',
    color: '#0D9488',
    description: 'Космос, фізика, біотехнології та наукові відкриття.',
  },
  {
    slug: 'security',
    name: 'Кібербезпека',
    color: '#E11D48',
    description: 'Захист даних, вразливості мереж, HTTP-заголовки та приватність.',
  },
  {
    slug: 'economy',
    name: 'Економіка',
    color: '#D97706',
    description: 'Стартапи, ринок ІТ, фінансові технології та інвестиції.',
  },
  {
    slug: 'culture',
    name: 'Культура',
    color: '#9333EA',
    description: 'Цифрове мистецтво, книги, кіно та освітні ініціативи.',
  },
  {
    slug: 'sport',
    name: 'Спорт',
    color: '#16A34A',
    description: 'Кіберспорт, технології у спорті та головні змагання.',
  },
];

const articlesData = [
  {
    categorySlug: 'tech',
    title: 'React 19 та Vite: чому фронтенд став швидшим у збірці',
    summary:
      'Огляд сучасного підходу до збірки React-застосунків на базі ES-модулів без зайвих налаштувань конфігурації.',
    content:
      'Сучасні вебзастосунки дедалі частіше переходять на Vite завдяки миттєвому запуску dev-сервера та швидкому Hot Module Replacement.\n\nНа відміну від традиційних бандлерів, Vite використовує нативні ES-модулі браузера під час розробки та збирає оптимізований продакшн-бандл через Rollup. У поєднанні з React 18+ та TypeScript у строгому режимі це дозволяє студентам і командам швидко виявляти помилки типізації ще до запуску коду в браузері.\n\nОсобливу увагу приділяють зменшенню розміру фінального JavaScript, що напряму впливає на показники Lighthouse на мобільних пристроях.',
    sourceName: 'DevUA',
    sourceUrl: 'https://dou.ua',
    readMinutes: 4,
    hoursAgo: 2,
  },
  {
    categorySlug: 'tech',
    title: 'TypeScript у режимі strict: 5 типових помилок початківців',
    summary:
      'Як уникнути неявного типу any, правильно типізувати відповіді від API та події форм у React.',
    content:
      'Увімкнення прапорця strict у tsconfig.json спочатку здається суворим обмеженням, але саме воно рятує від більшості помилок під час виконання.\n\nНайчастіше розробники стикаються з нетипізованими об’єктами після response.json(), обробкою null та undefined у полях форм і відсутністю чітких інтерфейсів для props компонентів.\n\nПрактика описувати окремі інтерфейси для моделей даних (наприклад, Article чи Category) робить код прозорим і зрозумілим для всієї команди.',
    sourceName: 'TS Digest',
    sourceUrl: 'https://www.typescriptlang.org',
    readMinutes: 5,
    hoursAgo: 6,
  },
  {
    categorySlug: 'tech',
    title: 'Як працює REST API у клієнт-серверних вебзастосунках',
    summary:
      'Розбір методів GET, POST, PUT, DELETE та кодів відповідей HTTP на прикладі новинної стрічки.',
    content:
      'Взаємодія між React-клієнтом і Node.js-сервером будується поверх протоколу HTTP. Кожен запит містить метод, URL-адресу, заголовки (наприклад, Authorization із JWT-токеном та Content-Type: application/json) і, за потреби, тіло запиту.\n\nСервер повертає код стану: 200 OK для успішного отримання даних, 201 Created після створення нового запису, 401 Unauthorized за відсутності токена та 404 Not Found, якщо ресурс не знайдено.\n\nЧітке дотримання цих правил робить клієнтський код простим і передбачуваним.',
    sourceName: 'WebNotes',
    sourceUrl: 'https://developer.mozilla.org',
    readMinutes: 4,
    hoursAgo: 11,
  },
  {
    categorySlug: 'science',
    title: 'Нові знімки екзопланет: що вдалося побачити інфрачервоному телескопу',
    summary:
      'Астрономи опублікували спектральний аналіз атмосфери далекої планети з ознаками водяної пари.',
    content:
      'Команда дослідників представила результати спостережень за системою на відстані понад 120 світлових років від Землі.\n\nЗавдяки чутливим інфрачервоним сенсорам вдалося зафіксувати слабкі лінії поглинання молекул води та метану у верхніх шарах атмосфери. Такі дані допомагають точніше моделювати клімат далеких світів.\n\nНаступний етап дослідження триватиме пів року й охопить ще три сусідні екзопланети.',
    sourceName: 'ScienceHub',
    sourceUrl: 'https://science.nasa.gov',
    readMinutes: 3,
    hoursAgo: 4,
  },
  {
    categorySlug: 'science',
    title: 'Квантові симулятори допомогли змоделювати нові матеріали для батарей',
    summary:
      'Дослідники перевірили сотні комбінацій літій-сірчаних електродів за лічені години.',
    content:
      'Моделювання хімічних реакцій на класичних комп’ютерах потребує величезних обчислювальних ресурсів. Використання спеціалізованих квантових алгоритмів дозволило значно прискорити пошук стабільних сполук.\n\nОтримані результати відкривають шлях до акумуляторів із більшою ємністю та повільнішою деградацією після тисяч циклів заряджання.',
    sourceName: 'NaukaToday',
    sourceUrl: 'https://www.nature.com',
    readMinutes: 4,
    hoursAgo: 15,
  },
  {
    categorySlug: 'science',
    title: 'Штучні нейромережі в біоінформатиці: прогнозування структури білків',
    summary:
      'Як алгоритми машинного навчання скоротили час лабораторних досліджень із місяців до днів.',
    content:
      'Біоінформатика активно поєднує класичну статистику та глибоке навчання для аналізу амінокислотних послідовностей.\n\nВідкриті бази передбачених структур білків вже допомагають університетським лабораторіям у всьому світі швидше тестувати нові гіпотези.',
    sourceName: 'BioLab',
    sourceUrl: 'https://www.sciencedaily.com',
    readMinutes: 5,
    hoursAgo: 26,
  },
  {
    categorySlug: 'security',
    title: 'HTTPS і TLS 1.3: чому шифрування трафіку стало стандартом за замовчуванням',
    summary:
      'Пояснення різниці між відкритим HTTP і захищеним HTTPS та роль сертифікатів у браузері.',
    content:
      'Звичайний протокол HTTP передає заголовки, паролі та JSON-дані у відкритому вигляді, тому будь-який посередник у публічній Wi-Fi мережі може перехопити або змінити запит.\n\nHTTPS додає рівень шифрування TLS 1.3, який скорочує кількість обмінів при встановленні з’єднання та гарантує цілісність даних.\n\nСучасні хостинги на кшталт Vercel і Render автоматично видають безкоштовні SSL-сертифікати для кожного вебзастосунку.',
    sourceName: 'CyberUA',
    sourceUrl: 'https://owasp.org',
    readMinutes: 4,
    hoursAgo: 3,
  },
  {
    categorySlug: 'security',
    title: 'Зберігання паролів із bcrypt та захист маршрутів за допомогою JWT',
    summary:
      'Чому паролі ніколи не можна зберігати у відкритому вигляді та як працює підпис токена.',
    content:
      'Навіть у навчальних проєктах на Express необхідно хешувати паролі за допомогою алгоритму bcrypt із використанням випадкової «солі».\n\nПісля успішного входу сервер формує JSON Web Token (JWT), підписаний секретним ключем зі змінної оточення. Клієнт передає цей токен у заголовку Authorization: Bearer <token>, а серверний middleware перевіряє його перед доступом до персональної стрічки чи закладок.',
    sourceName: 'SecNotes',
    sourceUrl: 'https://jwt.io',
    readMinutes: 5,
    hoursAgo: 9,
  },
  {
    categorySlug: 'security',
    title: 'Заголовки CORS та CSP: базовий захист фронтенду від сторонніх запитів',
    summary:
      'Як правильно налаштувати політику доступу між клієнтом на Vite та бекендом на Express.',
    content:
      'Коли клієнт працює на одному домені або порту, а API — на іншому, браузер автоматично надсилає preflight-запит OPTIONS для перевірки дозволів CORS.\n\nЧітке зазначення дозволеного джерела у змінній CLIENT_URL захищає сервер від небажаних звернень зі сторонніх сайтів.',
    sourceName: 'CyberUA',
    sourceUrl: 'https://developer.mozilla.org',
    readMinutes: 3,
    hoursAgo: 20,
  },
  {
    categorySlug: 'economy',
    title: 'Українські освітні стартапи залучили нові гранти на розвиток онлайн-платформ',
    summary:
      'Фокус інвесторів змістився на практичні інструменти для навчання програмуванню та аналітики.',
    content:
      'У 2026 році попит на прикладні онлайн-курси з веброзробки та роботи з базами даних залишається стабільно високим.\n\nНевеликі команди студентів і випускників технічних коледжів дедалі частіше створюють власні мікросервіси та агрегатори контенту як перші комерційні продукти.',
    sourceName: 'TechBiz',
    sourceUrl: 'https://ain.ua',
    readMinutes: 3,
    hoursAgo: 5,
  },
  {
    categorySlug: 'economy',
    title: 'Хмарні сервіси для стартапів: порівняння безкоштовних тарифів для деплою',
    summary:
      'Скільки коштує запуск навчального вебпроєкту на зв’язці Vercel + Render + Neon.',
    content:
      'Щоб показати робочий сайт викладачу або першим користувачам, не обов’язково орендувати окремий сервер.\n\nСтатичний фронтенд на Vite зручно розміщувати на Vercel або Netlify, Node.js-сервер — на Render чи Railway, а реляційну базу даних — у хмарному PostgreSQL від Neon або Supabase.',
    sourceName: 'CloudPulse',
    sourceUrl: 'https://vercel.com',
    readMinutes: 4,
    hoursAgo: 14,
  },
  {
    categorySlug: 'economy',
    title: 'Попит на Junior-розробників із навичками повного циклу (Full-Stack)',
    summary:
      'Роботодавці очікують розуміння TypeScript, REST API, SQL та базового Git-процесу.',
    content:
      'Аналіз вакансій показує, що навіть на стартових позиціях цінується вміння не лише верстати інтерфейс на React, а й розуміти, як дані зберігаються в базі та передаються по HTTP.\n\nВласний пет-проєкт із чистим кодом, зрозумілим README та історією комітів у GitHub помітно виділяє кандидата серед інших.',
    sourceName: 'CareerIT',
    sourceUrl: 'https://jobs.dou.ua',
    readMinutes: 4,
    hoursAgo: 30,
  },
  {
    categorySlug: 'culture',
    title: 'Як цифрові архіви допомагають зберігати українську культурну спадщину',
    summary:
      'Музеї та бібліотеки публікують відкриті каталоги оцифрованих книг і мистецьких колекцій.',
    content:
      'Сучасні вебплатформи дозволяють переглядати рідкісні видання, історичні фотографії та 3D-моделі експонатів прямо з екрана смартфона.\n\nЗручна фільтрація за темами та швидкий пошук роблять культурні архіви доступними для студентів, дослідників і всіх охочих.',
    sourceName: 'CultMedia',
    sourceUrl: 'https://chytomo.com',
    readMinutes: 3,
    hoursAgo: 8,
  },
  {
    categorySlug: 'culture',
    title: 'Типографіка у вебдизайні: чому читабельність важливіша за складні ефекти',
    summary:
      'Прості правила підбору контрастних кольорів і розмірів шрифтів для новинних сайтів.',
    content:
      'Користувачі новинних агрегаторів насамперед сканують заголовки та короткі анотації. Чіткий контраст між текстом і фоном, достатні відступи між картками та зрозумілі бейджі категорій роблять читання комфортним.\n\nКрім того, високий контраст позитивно впливає на оцінку Accessibility у Lighthouse.',
    sourceName: 'DesignUA',
    sourceUrl: 'https://web.dev',
    readMinutes: 3,
    hoursAgo: 18,
  },
  {
    categorySlug: 'culture',
    title: 'Безкоштовні відкриті лекції з інженерії програмного забезпечення цієї осені',
    summary:
      'Добірка онлайн-зустрічей для студентів коледжів і університетів про архітектуру вебу.',
    content:
      'Спільнота українських розробників анонсувала серію відкритих вебінарів про проєктування API, роботу з реляційними базами даних і підготовку до технічних співбесід.',
    sourceName: 'EduStream',
    sourceUrl: 'https://prometheus.org.ua',
    readMinutes: 2,
    hoursAgo: 35,
  },
  {
    categorySlug: 'sport',
    title: 'Аналітика даних у футболі: як сенсори та алгоритми змінюють тренування',
    summary:
      'Тренерські штаби використовують трекінг швидкості й навантаження у реальному часі.',
    content:
      'Сучасні спортивні клуби збирають тисячі метрик під час кожного матчу та тренування: від дистанції спринтів до точності передач під тиском.\n\nСпеціальні вебдашборди допомагають аналітикам швидко знаходити закономірності та запобігати перевтомі гравців.',
    sourceName: 'SportTech',
    sourceUrl: 'https://sport.ua',
    readMinutes: 3,
    hoursAgo: 7,
  },
  {
    categorySlug: 'sport',
    title: 'Студентська ліга з кіберспорту: підсумки зимового онлайн-турніру',
    summary:
      'Команди з 14 коледжів змагалися у фінальному етапі, трансляцію дивилися тисячі глядачів.',
    content:
      'Цьогорічний турнір об’єднав студентські команди з усієї країни. Організатори відзначили високий рівень підготовки та злагоджену командну взаємодію.\n\nУчасники також мали змогу долучитися до розробки турнірної таблиці та стрічки результатів у реальному часі.',
    sourceName: 'CyberSportUA',
    sourceUrl: 'https://hltv.org',
    readMinutes: 3,
    hoursAgo: 16,
  },
  {
    categorySlug: 'sport',
    title: 'Мобільні трекери активності: огляд трендів серед аматорського бігу',
    summary:
      'Чому прості маршрути та щоденні цілі допомагають утримувати регулярний темп тренувань.',
    content:
      'Популярність бігових спільнот зростає завдяки зручним мобільним вебсервісам, де можна вести статистику пробіжок і ділитися маршрутами з друзями.',
    sourceName: 'RunClub',
    sourceUrl: 'https://strava.com',
    readMinutes: 2,
    hoursAgo: 28,
  },
];

async function main() {
  console.log('Починаємо заповнення бази даних...');

  const categoryMap = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        color: cat.color,
        description: cat.description,
      },
      create: cat,
    });
    categoryMap[cat.slug] = saved;
  }

  const existingCount = await prisma.article.count();
  if (existingCount === 0) {
    const now = Date.now();
    for (const item of articlesData) {
      const category = categoryMap[item.categorySlug];
      await prisma.article.create({
        data: {
          title: item.title,
          summary: item.summary,
          content: item.content,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          readMinutes: item.readMinutes,
          publishedAt: new Date(now - item.hoursAgo * 60 * 60 * 1000),
          categoryId: category.id,
        },
      });
    }
    console.log(`Додано ${articlesData.length} новин.`);
  } else {
    console.log(`У базі вже є ${existingCount} новин, пропускаємо дублювання.`);
  }

  const demoEmail = 'student@college.ua';
  const existingUser = await prisma.user.findUnique({
    where: { email: demoEmail },
  });

  if (!existingUser) {
    const passwordHash = await bcrypt.hash('student1234', 10);
    const demoUser = await prisma.user.create({
      data: {
        name: 'Олег Студент',
        email: demoEmail,
        passwordHash,
      },
    });

    await prisma.userTopic.createMany({
      data: [
        { userId: demoUser.id, categoryId: categoryMap.tech.id },
        { userId: demoUser.id, categoryId: categoryMap.science.id },
        { userId: demoUser.id, categoryId: categoryMap.security.id },
      ],
    });
    console.log('Створено тестового користувача: student@college.ua / student1234');
  }

  console.log('База даних готова!');
}

main()
  .catch((error) => {
    console.error('Помилка seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
