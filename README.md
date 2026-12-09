https://daniilbukreev.github.io/BookTracker_mvp/

# BookTracker

Персональная библиотека книг: поиск по каталогу, добавление книг в личную
коллекцию, статусы чтения («Хочу прочитать» / «Читаю» / «Прочитано») и личные
оценки. Full-stack-приложение: SPA на React + собственный REST API на Express
с постоянным хранением в SQLite.

## Развёрнутые части проекта

| Часть | Ссылка |
| --- | --- |
| Статический лендинг (этап 2) | [https://daniilbukreev.github.io/BookTracker/](https://github.com/daniilbukreev/BookTracker) |
| Frontend-приложение | https://daniilbukreev.github.io/BookTracker_mvp/ |
| Backend API | https://booktracker-mvp.onrender.com |
| Репозиторий | https://github.com/daniilbukreev/BookTracker_mvp |

## Возможности

- **Поиск книг**: полнотекстовый поиск по названию, автору, ISBN и описанию;
  фильтры по жанру, диапазону годов, рейтингу и статусу в личной библиотеке;
  сортировка по названию, году и рейтингу; пагинация.
- **Страница книги**: описание и метаданные; добавление в библиотеку, выбор
  статуса, личная оценка, изменение и удаление записи.
- **Моя библиотека**: счётчики по статусам, доля прочитанных книг, фильтрация,
  поиск, сортировка, быстрое изменение статуса и удаление.
- Состояния загрузки, успеха, пустого результата и ошибки на всех операциях;
  клиентская и серверная валидация; адаптивный интерфейс.

**Функция повышенной сложности** — полнотекстовый поиск со сложной фильтрацией
и сортировкой (см. `src/utils/bookFilters.ts`). Функция встроена в основной
сценарий приложения: поиск идёт по нескольким полям книги, комбинируется с
пятью фильтрами (включая статус личной записи) и четырьмя вариантами
сортировки.

## Архитектура

```text
src/                      Frontend (React + TypeScript + Vite)
  api/                    HTTP-клиент с обработкой ошибок сервера
  app/                    Redux store и типизированные hooks
  components/             переиспользуемые компоненты
  features/books/         типы каталога, booksSlice и селекторы
  features/library/       librarySlice, селекторы (createSelector) и CRUD через createAsyncThunk
  pages/                  страницы: поиск, книга, библиотека
  utils/                  фильтрация, сортировка и валидация форм
  test/                   настройка тестов и фикстуры
server/                   Backend (Node.js + TypeScript + Express)
  src/config.ts           конфигурация из переменных окружения
  src/db.ts               подключение SQLite, схема и сидинг каталога
  src/seedData.ts         стартовый каталог книг
  src/validation.ts       серверная валидация входных данных
  src/services/           бизнес-логика и работа с данными
  src/routes/             HTTP-маршруты (тонкий слой)
  src/app.ts              сборка Express-приложения и обработка ошибок
  test/                   интеграционные тесты API
tests/                    Playwright: E2E- и визуальные тесты
.storybook/               конфигурация Storybook
```

- **Frontend.** Данные в компонентах читаются через typed Redux hooks;
  все асинхронные запросы к API выполняются через `createAsyncThunk`
  (`fetchBooks`, `loadLibrary`, `addBookToLibrary`, `changeLibraryEntry`,
  `removeBookFromLibrary`). Маршруты React Router: `/` (поиск),
  `/books/:bookId` (книга), `/library` (библиотека).
- **Backend.** Слои разделены: маршруты (`routes/`) только принимают запрос,
  бизнес-логика и SQL — в `services/`, валидация — в `validation.ts`.
  Ошибки приводятся к корректным HTTP-кодам в централизованном обработчике.

## Модель данных

| Таблица | Поля | Примечание |
| --- | --- | --- |
| `books` | `id`, `title`, `author`, `description`, `year`, `genre`, `pages`, `isbn`, `cover`, `cover_label`, `catalog_rating` | каталог, сидится при первом запуске |
| `library_entries` | `id`, `book_id → books(id)`, `status` (`want`/`reading`/`done`), `rating` (1–5 или NULL), `updated_at` | `UNIQUE(book_id)` — книга не дублируется в библиотеке |

## API

Базовый префикс — `/api`. Ошибки возвращаются как `{ "error": "сообщение" }`.

| Метод | Маршрут | Описание | Коды |
| --- | --- | --- | --- |
| GET | `/api/books` | список книг каталога | 200 |
| GET | `/api/books/:id` | книга по id | 200, 404 |
| GET | `/api/library` | все записи библиотеки | 200 |
| POST | `/api/library` | добавить книгу: `{ bookId, status, rating? }` | 201, 400, 404, 409 |
| PATCH | `/api/library/:id` | изменить запись: `{ status?, rating? }` | 200, 400, 404 |
| DELETE | `/api/library/:id` | удалить запись | 204, 404 |

Пример ответа `POST /api/library` (201):

```json
{
  "id": "f03f6883-bb74-4c0f-9675-6c31ce0d14e2",
  "bookId": "blue-hour",
  "status": "reading",
  "rating": null,
  "updatedAt": "2026-12-08T21:36:04.374Z"
}
```

## Переменные окружения

Шаблоны — в `.env.example` (корень) и `server/.env.example`.

| Переменная | Где | Назначение |
| --- | --- | --- |
| `VITE_API_URL` | frontend | базовый URL API; если пусто, dev-сервер проксирует `/api` на `localhost:4000` |
| `PORT` | backend | порт HTTP-сервера (по умолчанию 4000) |
| `CORS_ORIGIN` | backend | разрешённый origin (например, адрес GitHub Pages) |
| `DATABASE_PATH` | backend | путь к файлу SQLite |

## Локальный запуск

```bash
# 1. Backend (терминал 1)
cd server
npm install
cp .env.example .env
npm run dev          # http://localhost:4000/api

# 2. Frontend (терминал 2)
npm install
npm run dev          # http://localhost:5173/BookTracker_mvp/
```

База данных готовится автоматически: при первом запуске сервер создаёт файл
SQLite по пути `DATABASE_PATH`, применяет схему и заполняет каталог книг.
Отдельных миграций не требуется; чтобы начать с чистой базы, достаточно
удалить файл `server/data/booktracker.db`.

## Тесты

```bash
npm test              # unit- и компонентные тесты (Vitest + Testing Library)
npm run test:api      # интеграционные тесты API (Vitest, in-memory SQLite)
npm run test:e2e      # E2E-тесты через интерфейс и реальный API (Playwright)
npm run test:visual   # скриншотное сравнение историй Storybook (Playwright)
npm run storybook     # Storybook с историями компонентов
```

Перед первым запуском Playwright-тестов: `npx playwright install chromium`.
Визуальные тесты сравнивают скриншоты с эталонами в
`tests/visual/components.spec.ts-snapshots`; при намеренном изменении
интерфейса эталоны обновляются командой
`npm run test:visual -- --update-snapshots`. Эталоны создавались на Windows,
на другой ОС их нужно перегенерировать.

## Деплой

- **Frontend** — GitHub Pages через `.github/workflows/deploy.yml`. URL
  backend API задаётся переменной `VITE_API_URL` в
  Settings → Secrets and variables → Actions → Variables репозитория.
- **Backend** — любой хостинг Node.js (например, Render): команда сборки
  `npm install && npm run build`, команда запуска `npm run serve`,
  переменные окружения `PORT` (выдаёт хостинг), `CORS_ORIGIN`
  (адрес frontend) и `DATABASE_PATH` (например, `data/booktracker.db` —
  желательно на подключённом диске, чтобы данные переживали перезапуски).

## Ключевые технические решения

- **Express + better-sqlite3.** Минимальный самодостаточный бэкенд без
  внешних сервисов: SQLite даёт постоянное хранение и транзакции, синхронный
  драйвер упрощает код, in-memory база позволяет изолировать API-тесты.
- **createAsyncThunk + rejectWithValue.** Ошибки API (включая сообщения
  сервера) попадают в Redux state и отображаются в интерфейсе единообразно.
- **Валидация на обеих сторонах.** Клиент проверяет форму до отправки,
  сервер повторно проверяет все поля и возвращает 400/409 с понятным текстом.
- **Разделение страниц на компоненты.** Заголовок, панели состояний,
  пагинация, панель поиска, строки и обзор библиотеки, панель личной записи —
  переиспользуемые компоненты с историями в Storybook.
