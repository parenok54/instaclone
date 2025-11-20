# Instagram MVP Monorepo

Структура:
- apps/web — Next.js 14 (TypeScript, App Router, Tailwind)
- apps/api — NestJS 10 (TypeScript)
- docker-compose.yml — Postgres + Redis для разработки

Быстрый старт:
1) Установка зависимостей
```
C:\Program Files\nodejs\npm.cmd install --workspaces
```
2) Запуск сервисов БД/кэша
```
docker compose up -d
```
3) Запуск приложений
- Web:
```
C:\Program Files\nodejs\npm.cmd run dev --workspace apps/web
```
- API:
```
C:\Program Files\nodejs\npm.cmd run start:dev --workspace apps/api
```

