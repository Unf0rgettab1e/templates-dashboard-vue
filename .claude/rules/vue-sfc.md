---
paths:
  - "src/**/*.vue"
---

# Vue SFC конвенции

- Всегда `<script setup lang="ts">`, порядок блоков: `<script>` → `<template>` → `<style>` (если есть)
- Использовать `import type { ... }` для импорта типов, обычный `import` для значений
- B24 UI компоненты (префикс `B24`) автоимпортируются глобально — не импортировать вручную. Полный список в `components.d.ts`
- Иконки импортировать явно: `import Bell1Icon from '@bitrix24/b24icons-vue/main/Bell1Icon'`
- Composables из `@bitrix24/b24ui-nuxt` (`useToast`, `useColorMode`, `useState`, `defineShortcuts`) — глобальные, не импортировать. Список в `auto-imports.d.ts`
- Кастомные компоненты в `src/components/` автоимпортируются: `HomeChart`, `UserMenu` и т.д. — без явного импорта
- Кастомизация B24 UI через проп `:b24ui="{ root: '...', body: '...' }"`
- Стилизация: Tailwind-классы + CSS-переменные B24 (`--ui-color-*`). Избегать `<style scoped>` без крайней необходимости
- Максимум 3 атрибута в одну строку в шаблонах (ESLint `vue/max-attributes-per-line`)
