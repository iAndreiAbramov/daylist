---
name: No lint/type suppression comments
description: Не использовать eslint-disable и @ts-ignore/@ts-expect-error/@ts-nocheck — исправлять корневую причину
type: feedback
---

Никогда не добавлять инлайн-комментарии для подавления линтера или TypeScript:

- `eslint-disable`, `eslint-disable-next-line`
- `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`

**Why:** Пользователь считает подавление линтера/тайпчекера маскировкой проблем. Допустимо только в исключительных случаях с явного одобрения.

**How to apply:** Если ESLint или TypeScript ругается — рефакторить код, исправить типы, или настроить правило в конфиге для конкретных паттернов файлов. Не подавлять инлайн-комментариями.
