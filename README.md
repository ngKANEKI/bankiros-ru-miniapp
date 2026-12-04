# Bankiros — Telegram Mini App

Неофициальный финансовый концепт: каталог предложений, сравнение, калькуляторы, финансовый план и сохранённые продукты.

## Запуск

```bash
npm ci
npm run dev
```

## Проверка и сборка

```bash
npm test
npm run build
```

Production-сборка создаётся в `dist/`. Относительные URL ресурсов позволяют размещать приложение в подкаталоге GitHub Pages.

## GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` устанавливает зависимости, запускает тесты, собирает приложение и публикует `dist/` в GitHub Pages при каждом push в `main`.

Telegram-бот: [@bankiros_ru_bot](https://t.me/bankiros_ru_bot).

> Проект не является банком или официальным сервисом Bankiros.ru. Условия и источники отображаются в интерфейсе; сценарные расчёты не являются публичной офертой.
