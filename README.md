<p align="center">
  <img src=".github/assets/banner.svg" alt="Тайный Санта — Christmas in Colors" width="100%"/>
</p>

<h1 align="center">🎄 Тайный Санта <span style="color:#d4af37">·</span> Christmas in Colors</h1>

<p align="center">
  <b>Эстетичная рождественская жеребьёвка для своих.</b><br/>
  Full-stack Next.js. Запуск одной командой. Приватные результаты. Без аккаунтов.
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-0b1f17?style=for-the-badge&logo=next.js&logoColor=f4ecd6"/>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white"/>
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-SQLite-2d3748?style=for-the-badge&logo=prisma&logoColor=f4ecd6"/>
  <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-3-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white"/>
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer_Motion-11-7a1a2d?style=for-the-badge&logo=framer&logoColor=f4ecd6"/>
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-9_passing-16a34a?style=for-the-badge&logo=vitest&logoColor=f4ecd6"/>
</p>

<p align="center">
  <a href="#-за-30-секунд">Быстрый старт</a> ·
  <a href="#-как-это-выглядит">Демо</a> ·
  <a href="#-что-умеет">Фичи</a> ·
  <a href="#-креды">Креды</a> ·
  <a href="#-алгоритм-жеребьёвки">Алгоритм</a> ·
  <a href="#-безопасность">Безопасность</a>
</p>

---

## ✨ Что это

Организатор создаёт игру, настраивает правила и сроки, рассылает **одну ссылку**. Друзья регистрируются без аккаунтов. Жеребьёвка даёт каждому имя подопечного — а в режиме **Christmas in Colors** ещё и цвет, которому должен соответствовать подарок.

<p align="center">
  <img src=".github/assets/palette.svg" alt="14-цветная палитра Christmas in Colors" width="100%"/>
</p>

---

## 🎁 Как это выглядит

Момент раскрытия — закрытая коробка → имя подопечного → цвет подарка → смена акцента интерфейса + конфетти.

<p align="center">
  <img src=".github/assets/reveal.svg" alt="Анимация раскрытия подарка" width="720"/>
</p>

> Все анимации учитывают `prefers-reduced-motion`.

---

## ⚡️ За 30 секунд

```bash
git clone <this-repo> secret_santa && cd secret_santa
cp .env.example .env
# впишите ADMIN_PASSWORD и SESSION_SECRET (см. ниже)
docker compose up --build -d
```

Открыть `http://localhost:3000` → `/new` → ввести `ADMIN_PASSWORD` → создать игру → рассылать ссылку `/g/<slug>`.

Для мгновенного демо:

```bash
npm install && npx prisma migrate dev && npm run seed
# откройте /g/demo — там 14 участников и напечатанные личные ссылки
```

---

## 🔑 Креды

Не нужны ни аккаунты, ни внешние API. Два своих секрета:

| Переменная        | Что это                            | Как сгенерировать                              |
|-------------------|------------------------------------|-------------------------------------------------|
| `ADMIN_PASSWORD`  | пароль организатора (вход в панель, создание игры) | `openssl rand -base64 24`                       |
| `SESSION_SECRET`  | HMAC-ключ admin-cookie, ≥32 байт   | `openssl rand -hex 32`                          |

```bash
# быстро, всё сразу:
echo "ADMIN_PASSWORD=$(openssl rand -base64 24)"
echo "SESSION_SECRET=$(openssl rand -hex 32)"
```

Заполните `.env`:

```env
DATABASE_URL="file:./prisma/data/dev.db"
ADMIN_PASSWORD="вставьте сгенерированное"
SESSION_SECRET="вставьте сгенерированное"
NEXT_PUBLIC_APP_URL="http://localhost:3000"   # на проде — ваш HTTPS-домен
```

> ⚠️ `SESSION_SECRET` не меняйте во время живой игры — invalidate все admin-сессии.

---

## 🧭 Куда ходить

| URL                        | Кто           | Зачем                                         |
|----------------------------|---------------|-----------------------------------------------|
| `/`                        | все           | список недавних игр                           |
| `/new`                     | организатор   | создание игры (пароль)                        |
| `/g/<slug>`                | участники     | публичная страница игры, кнопка «Участвовать» |
| `/g/<slug>/p/<token>`      | один участник | личная страница, результат жеребьёвки         |
| `/g/<slug>/admin/login`    | организатор   | вход в панель                                 |
| `/g/<slug>/admin`          | организатор   | полный контроль                               |

Персональная ссылка сохраняется в `localStorage` → участник возвращается сразу на свой результат. Кнопка «Скопировать» для переноса на другое устройство.

---

## 🎛 Что умеет

<table>
<tr>
<td width="50%" valign="top">

### 🎨 Игра
- Два режима: **Classic** и **Christmas in Colors**
- 14 цветов из коробки + свои (HEX, metallic gold/silver)
- Обратный отсчёт до регистрации и до вручения
- Интерактивная палитра с hover-подсказками
- Атмосферный снег, мягкие градиенты
- Полная русская локализация

</td>
<td width="50%" valign="top">

### 🧑‍💼 Панель организатора
- Настройки игры, правила, бюджет
- Управление участниками и палитрой
- Ограничения: одно- и двусторонние
- Запрет взаимных пар (без 2-циклов)
- Досрочное закрытие / продление регистрации
- Восстановление личных ссылок участников
- Счётчик «кто уже открыл результат»

</td>
</tr>
<tr>
<td valign="top">

### 🎁 Раскрытие
- Закрытый подарочный конверт
- Анимация открытия, появление имени
- Задержанное раскрытие цвета
- Плавная смена акцентного цвета интерфейса
- Конфетти в цвет подарка
- Повтор анимации без спойлера

</td>
<td valign="top">

### 🛡 Приватность
- Результаты **не** попадают в HTML других страниц
- Токены — 24 случайных байта (base64url)
- `X-Robots-Tag: noindex, nofollow` + `/robots.txt`
- Timing-safe сравнение пароля
- Rate-limit на join / login / create
- HMAC-подпись admin-cookie (12h TTL)

</td>
</tr>
</table>

---

## 🧮 Алгоритм жеребьёвки

Рандомизированный backtracking с feasibility-lookahead. Строго соблюдает:

- ❌ самоназначения
- 🚫 односторонние запреты (`A → B`)
- 🚫🚫 двусторонние запреты
- 🔁 опциональный запрет взаимных пар (без 2-циклов)
- 🎨 распределение цветов **независимо** от распределения подопечных

<details>
<summary><b>Как распределяются цвета</b></summary>

- `цвета == участники` → перестановка, каждый цвет ровно один раз
- `цветов меньше` → round-robin по перетасованному списку, разница по количеству ≤ 1
- `цветов больше` → случайное подмножество

</details>

Если распределение невозможно — транзакция откатывается и показывается понятное сообщение. Атомарная запись + `drawLock` защищают от одновременных запусков. Повторная жеребьёвка — только с явным подтверждением.

---

## 🧪 Тесты

```bash
npm test
```

Покрыто: классическая жеребьёвка на 14 человек, уникальность, самоназначения, одно/двусторонние ограничения, запрет взаимных пар, невозможные конфигурации, распределение цветов при `=`, `<` и `>` количеств.

```
✓ tests/draw.test.ts  (9 tests)
Test Files  1 passed
     Tests  9 passed
```

---

## 🧱 Стек

| Слой       | Что                                                  |
|------------|------------------------------------------------------|
| Frontend   | Next.js 14 App Router, React 18, TypeScript          |
| UI         | Tailwind CSS, Framer Motion, Lucide, canvas-confetti |
| Backend    | Next.js Route Handlers, Zod                          |
| DB         | Prisma 5 + SQLite (файл в Docker volume)             |
| Auth       | HMAC-подписанная httpOnly cookie                     |
| Tests      | Vitest                                               |
| Deploy     | Docker, docker compose                               |

Никаких платных сервисов, микросервисов, очередей, Redis. Один контейнер, один файл БД, один домен.

---

## 🚀 Развёртывание на VPS

1. Docker + docker compose.
2. `git clone` на сервер.
3. Заполнить `.env` (стойкие `ADMIN_PASSWORD` и `SESSION_SECRET`, `NEXT_PUBLIC_APP_URL=https://your-domain`).
4. `docker compose up --build -d`.
5. Reverse-proxy (Caddy — проще всего) → `127.0.0.1:3000`, HTTPS выписывается автоматически.

<details>
<summary><b>Пример Caddyfile</b></summary>

```caddy
your-domain.com {
  reverse_proxy 127.0.0.1:3000
}
```

</details>

Данные живут в volume `sqlite-data`. Бэкап = скопировать `prod.db`.

---

## 🧊 Жизненный цикл игры

```
REGISTRATION_OPEN  →  REGISTRATION_CLOSED  →  DRAW_COMPLETED  →  GIFT_DAY  →  COMPLETED
       ↑                      ↑                      ↑                ↑
   открыты               дедлайн или            жеребьёвка       день вручения
 анкеты + редакт      закрытие админом          проведена
```

Все временные ограничения проверяются **на сервере**.

---

## 🛡 Безопасность

- Admin-cookie — httpOnly, HMAC-подпись, 12h TTL, `Secure` в production
- `ADMIN_PASSWORD` сравнивается `timingSafeEqual`
- Токены участников — `crypto.randomBytes(24)` → base64url
- Rate-limit (token bucket в памяти) на создание игры, join, admin login
- `X-Robots-Tag: noindex, nofollow` в хедерах + `/robots.txt` Disallow
- Результаты жеребьёвки загружаются **только** на серверной странице конкретного токена
- Никаких результатов в метаданных, OpenGraph или публичных API

---

<p align="center">
  <sub>Сделано с 🍷 и 🌲. Приятных праздников.</sub>
</p>
