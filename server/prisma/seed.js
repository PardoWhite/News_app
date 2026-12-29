import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categories = [
  {
    slug: 'tech',
    name: 'Технології',
    color: '#689bd2',
    description: 'Програмування, гаджети та новини IT-сфери.',
  },
  {
    slug: 'science',
    name: 'Наука',
    color: '#48b0a1',
    description: 'Космос, фізика та цікаві дослідження.',
  },
  {
    slug: 'security',
    name: 'Кібербезпека',
    color: '#de6b76',
    description: 'Захист акаунтів, мережі та приватність.',
  },
  {
    slug: 'economy',
    name: 'Економіка',
    color: '#d6a049',
    description: 'Ринок праці в IT, стартапи та фінанси.',
  },
  {
    slug: 'culture',
    name: 'Культура',
    color: '#b08cd4',
    description: 'Кіно, книги, дизайн та освіта.',
  },
  {
    slug: 'sport',
    name: 'Спорт',
    color: '#5ab574',
    description: 'Футбол, біг та кіберспорт.',
  },
];

const articles = [
  {
    categorySlug: 'tech',
    title: 'Чому Vite зараз частіше обирають замість Create React App',
    summary:
      'Короткий розбір, чому нові проєкти на React стартують швидше через Vite.',
    content:
      'Раніше для запуску React-сайту майже всі ставили Create React App, але зараз він уже застарів і повільно збирає проєкт.\n\nVite запускає сервер розробки майже миттєво, бо підвантажує модулі тільки тоді, коли вони реально потрібні в браузері. Для навчальних проєктів і курсових це дуже зручно: не треба чекати по пів хвилини після кожної правки.',
    sourceName: 'DOU',
    sourceUrl: 'https://dou.ua',
    readMinutes: 3,
    hoursAgo: 2,
  },
  {
    categorySlug: 'tech',
    title: 'Навіщо в TypeScript вмикати режим strict',
    summary:
      'Як сувора перевірка типів допомагає не ловити undefined у несподіваних місцях.',
    content:
      'Спочатку strict у tsconfig здається незручним, бо TypeScript свариться на кожну дрібницю і не дає просто кинути змінну без типу.\n\nАле на практиці це рятує від помилок на кшталт Cannot read properties of undefined, коли з бекенду прийшло не те поле або користувач ще не залогінився.',
    sourceName: 'TypeScript Docs',
    sourceUrl: 'https://www.typescriptlang.org',
    readMinutes: 4,
    hoursAgo: 7,
  },
  {
    categorySlug: 'tech',
    title: 'Як працює зв’язка React + Express через REST API',
    summary:
      'Основні методи HTTP-запитів GET, POST, PUT та DELETE на прикладі простого сайту.',
    content:
      'Фронтенд на React сам по собі не має доступу до бази даних, тому він спілкується з сервером на Node.js через HTTP.\n\nЩоб отримати список новин, браузер робить GET-запит. Для реєстрації або входу — POST із даними в JSON, а для оновлення списку улюблених тем — PUT.',
    sourceName: 'MDN Web Docs',
    sourceUrl: 'https://developer.mozilla.org',
    readMinutes: 4,
    hoursAgo: 13,
  },
  {
    categorySlug: 'science',
    title: 'Телескоп Вебба знайшов ознаки водяної пари на далекій екзопланеті',
    summary:
      'Астрономи проаналізували спектр світла та побачили сліди води в атмосфері.',
    content:
      'Дослідники вивчали планету, яка розташована більш ніж за 100 світлових років від нас.\n\nЗа допомогою інфрачервоних датчиків вдалося зафіксувати слабкі сліди водяної пари. Це ще не означає, що там є життя, але такі дані допомагають краще зрозуміти, як формуються атмосфери планет.',
    sourceName: 'NASA Science',
    sourceUrl: 'https://science.nasa.gov',
    readMinutes: 3,
    hoursAgo: 4,
  },
  {
    categorySlug: 'science',
    title: 'Нові дослідження акумуляторів: батареї триматимуть заряд довше',
    summary:
      'Вчені тестують літій-сірчані елементи, які повільніше втрачають ємність.',
    content:
      'Звичайні літій-іонні батареї через пару років активного використання помітно слабшають.\n\nУ нових експериментах команда хіміків змінила склад електроліту, завдяки чому акумулятор витримує більше циклів зарядки без сильного нагріву.',
    sourceName: 'Nature',
    sourceUrl: 'https://www.nature.com',
    readMinutes: 4,
    hoursAgo: 18,
  },
  {
    categorySlug: 'security',
    title: 'Чим відрізняється звичайний HTTP від захищеного HTTPS',
    summary:
      'Чому сайти без замочка в браузері небезпечні для передачі паролів.',
    content:
      'У звичайному HTTP всі дані летять по мережі у відкритому вигляді. Якщо підключитись до публічного Wi-Fi у кафе, сторонній може перехопити логін чи токен.\n\nHTTPS шифрує з’єднання через TLS, тому навіть якщо хтось перехопить трафік, прочитати запит він не зможе.',
    sourceName: 'OWASP',
    sourceUrl: 'https://owasp.org',
    readMinutes: 3,
    hoursAgo: 3,
  },
  {
    categorySlug: 'security',
    title: 'Чому паролі в базі зберігають через bcrypt, а не напряму',
    summary:
      'Базове пояснення хешування паролів і роботи JWT-токенів.',
    content:
      'Зберігати паролі в таблиці User звичайним текстом не можна — якщо базу зіллють, усі акаунти одразу зламають.\n\nТому перед записом у БД пароль пропускають через bcrypt, отримуючи хеш. А після входу сервер видає JWT-токен, який клієнт прикріплює до наступних запитів у заголовку Authorization.',
    sourceName: 'JWT.io',
    sourceUrl: 'https://jwt.io',
    readMinutes: 4,
    hoursAgo: 10,
  },
  {
    categorySlug: 'economy',
    title: 'Які навички зараз найчастіше просять у Junior-розробників',
    summary:
      'Огляд вимог у вакансіях для студентів та початківців у 2026 році.',
    content:
      'Більшість компаній хочуть бачити не просто знання синтаксису JavaScript, а вміння зібрати невеликий проєкт від початку до кінця.\n\nЗазвичай у вимогах є React, TypeScript, розуміння HTTP та REST API, базова робота з SQL і вміння користуватись Git.',
    sourceName: 'DOU Jobs',
    sourceUrl: 'https://jobs.dou.ua',
    readMinutes: 3,
    hoursAgo: 5,
  },
  {
    categorySlug: 'economy',
    title: 'Безкоштовні хостинги для студентських пет-проєктів',
    summary:
      'Де можна без оплати викласти сайт на React разом із сервером на Node.js.',
    content:
      'Для захисту курсової чи портфоліо не обов’язково купувати сервер.\n\nФронтенд на Vite легко розгортається на Vercel або Netlify буквально за пару хвилин, а бекенд на Express можна задеплоїти на Render разом із базою на Neon.',
    sourceName: 'AIN.UA',
    sourceUrl: 'https://ain.ua',
    readMinutes: 3,
    hoursAgo: 16,
  },
  {
    categorySlug: 'culture',
    title: 'Українські бібліотеки продовжують оцифровувати рідкісні книги',
    summary:
      'Старі видання та архіви тепер можна читати онлайн прямо з телефона.',
    content:
      'За останній рік кілька музеїв і бібліотек виклали у відкритий доступ сотні відсканованих книг та фотографій.\n\nЦе дуже виручає студентів і викладачів, бо потрібні матеріали тепер шукаються за пару кліків без поїздок в архіви.',
    sourceName: 'Читомо',
    sourceUrl: 'https://chytomo.com',
    readMinutes: 3,
    hoursAgo: 9,
  },
  {
    categorySlug: 'culture',
    title: 'Прості правила, щоб сайт не дратував очі при читанні новин',
    summary:
      'Трохи про контраст тексту, відступи між картками та мобільну верстку.',
    content:
      'На новинних сайтах користувач хоче швидко пробігти очима по заголовках.\n\nКоли шрифт не надто дрібний, між картками є нормальні відступи, а фон світлий із темним текстом, сторінка читається легко і на ноутбуці, і на смартфоні.',
    sourceName: 'Web.dev',
    sourceUrl: 'https://web.dev',
    readMinutes: 2,
    hoursAgo: 22,
  },
  {
    categorySlug: 'sport',
    title: 'Студентська ліга з кіберспорту завершила зимовий сезон',
    summary:
      'Команди з різних коледжів зіграли фінальні матчі в онлайн-форматі.',
    content:
      'У турнірі взяли участь понад десять студентських складів. Фінал транслювали наживо, а результати матчів оновлювались у таблиці на сайті.\n\nОрганізатори вже анонсували весняний відбір із новими дисциплінами.',
    sourceName: 'Sport.ua',
    sourceUrl: 'https://sport.ua',
    readMinutes: 3,
    hoursAgo: 6,
  },
  {
    categorySlug: 'sport',
    title: 'Як датчики на тренуваннях допомагають футболістам не перевантажуватись',
    summary:
      'Тренери відстежують дистанцію та пульс гравців у реальному часі.',
    content:
      'Зараз навіть у молодіжних командах часто використовують спеціальні трекери під формою.\n\nПісля тренування дані скидаються на сервер, і тренер бачить, хто вже втомився і кому варто знизити навантаження перед матчем.',
    sourceName: 'SportTech',
    sourceUrl: 'https://sport.ua',
    readMinutes: 3,
    hoursAgo: 20,
  },
];

async function main() {
  console.log('Заповнюємо базу...');

  const catBySlug = {};
  for (const cat of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        color: cat.color,
        description: cat.description,
      },
      create: cat,
    });
    catBySlug[cat.slug] = saved;
  }

  const count = await prisma.article.count();
  if (count === 0) {
    const now = Date.now();
    for (const item of articles) {
      await prisma.article.create({
        data: {
          title: item.title,
          summary: item.summary,
          content: item.content,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          readMinutes: item.readMinutes,
          publishedAt: new Date(now - item.hoursAgo * 60 * 60 * 1000),
          categoryId: catBySlug[item.categorySlug].id,
        },
      });
    }
    console.log('Додано новин:', articles.length);
  }

  const demoEmail = 'student@college.ua';
  const existing = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!existing) {
    const passwordHash = await bcrypt.hash('student1234', 10);
    const user = await prisma.user.create({
      data: {
        name: 'Олег',
        email: demoEmail,
        passwordHash,
      },
    });

    await prisma.userTopic.createMany({
      data: [
        { userId: user.id, categoryId: catBySlug.tech.id },
        { userId: user.id, categoryId: catBySlug.science.id },
      ],
    });
    console.log('Тестовий акаунт створено: student@college.ua / student1234');
  }

  console.log('Готово!');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
