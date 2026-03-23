---
paths:
  - "src/pages/**/*.vue"
---

# Конвенции страниц

- Файловая маршрутизация: файл в `src/pages/` = маршрут (пример: `analytics.vue` → `/analytics`)
- Вложенные маршруты: директория + `index.vue` (пример: `settings/index.vue` → `/settings`)
- Каждая страница оборачивается в `B24DashboardPanel` с `B24DashboardNavbar` в слоте `#header`
- Заголовок страницы из i18n: `page.{pageName}.seo.title`
- При наличии B24 фрейма устанавливать заголовок: `$b24.parent.setTitle(page.value.title)`
- Макет по умолчанию `default` из `src/layouts/default.vue` — не указывать явно, если не нужен другой
