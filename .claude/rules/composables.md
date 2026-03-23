---
paths:
  - "src/composables/**"
---

# Конвенции composables

- Именование: `use{Name}.ts` (простые) или `use{Name}/index.ts` + вспомогательные файлы (`api.ts`, `mocks.ts`, `formatters.ts`, `helpers.ts`) для сложных
- Паттерн: приватная функция `_use{Name}` → обёрнутая в `createSharedComposable` из `@vueuse/core` для общего состояния между компонентами
- Интеграция с B24: получать через `useB24()`. Проверять `b24Instance.isInit()` перед вызовами B24 API
- Без B24 фрейма: всегда предусматривать fallback на мок-данные когда `!isUseB24.value`
- Логирование: `const $logger = b24Instance.buildLogger('{composableName}')`
- Ошибки: отображать через `useToast().add({ title: 'Error', description: ..., color: 'air-primary-alert', icon: CloudErrorIcon })`
- Типы: определять в `src/types/index.d.ts`, переиспользовать типы из `@bitrix24/b24jssdk` и `@bitrix24/b24ui-nuxt`
- Экспорт: единственный именованный экспорт `export const use{Name} = createSharedComposable(_use{Name})`
