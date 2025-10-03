# Полноценный сайт «Идеи»

Приложение для публикации идей: регистрация и вход, создание идей, лайки и комментарии. Технологии: Node.js, Express, EJS, SQLite.

## Быстрый старт

1. Установите зависимости:
   ```bash
   npm install
   ```
2. Создайте файл окружения и при необходимости измените значения:
   ```bash
   cp .env.example .env
   ```
3. Инициализируйте тестовые данные (необязательно):
   ```bash
   npm run seed
   ```
4. Запустите сервер:
   ```bash
   npm start
   ```

Сайт будет доступен по адресу: `http://localhost:3000`

## Скрипты

- `npm run dev` — запуск с авто‑перезапуском
- `npm start` — обычный запуск
- `npm run seed` — заполнение демо‑данными

## Возможности

- Регистрация, вход, выход (сессии)
- Создание и просмотр идей
- Лайки и комментарии
- Защита: Helmet, CSRF, валидация

## Структура проекта

```
src/
  routes/
    auth.js
    ideas.js
  storage/
    db.js
  views/
    layout.ejs
    home.ejs
    auth/
      login.ejs
      signup.ejs
    ideas/
      index.ejs
      new.ejs
      show.ejs
    errors/
      404.ejs
  public/
server.js
scripts/
  seed.js
data/ (создается автоматически)
```

## Продакшн

- Установите переменную `SESSION_SECRET` в `.env` на длинную случайную строку
- Запускайте процесс в менеджере (pm2/systemd/докер)

## Запуск в Docker

```bash
docker build -t ideas-app .
docker run --rm -p 3000:3000 --env-file .env -v $(pwd)/data:/app/data ideas-app
# или с docker-compose
docker compose up --build
```

Доступ: `http://localhost:3000`
