<script setup lang="ts">
import type { TableColumn } from '@bitrix24/b24ui-nuxt'
import type { TableMeta, Row } from '@tanstack/vue-table'
import { h, resolveComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useB24 } from '../../composables/useB24'
import { useDealStats } from '../../composables/useDealStats'
import type { Sale } from '../../types'
import ChevronDownLIcon from '@bitrix24/b24icons-vue/outline/ChevronDownLIcon'

const { salesData, isLoading, formatCurrency, formatDateTimeShort, openDeal } = useDealStats()
const b24Instance = useB24()
const isUseB24 = computed(() => b24Instance.isInit())
const router = useRouter()
const B24Badge = resolveComponent('B24Badge')
const B24Button = resolveComponent('B24Button')
const B24Link = resolveComponent('B24Link')

const columns: TableColumn<Sale>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => `#${row.getValue('id')}`
  },
  {
    accessorKey: 'begindate',
    header: 'Begin date',
    cell: ({ row }) => {
      return formatDateTimeShort(new Date(row.getValue('begindate')))
    }
  },
  {
    accessorKey: 'closedate',
    header: () => {
      return h(
        B24Button,
        {
          color: 'air-tertiary-no-accent',
          label: 'Close date',
          size: 'sm',
          class: '-mx-2.5 [--ui-btn-height:20px]',
        },
        {
          trailing: () =>
            h(ChevronDownLIcon, {
              class: 'text-(--ui-btn-color) shrink-0 size-[13px]'
            })
        }
      )
    },
    cell: ({ row }) => {
      const value = row.getValue('closedate')
      if (value) {
        return formatDateTimeShort(new Date(`${value}`))
      }
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const color = {
        success: 'air-primary-success' as const,
        failed: 'air-primary-alert' as const,
        processing: 'air-tertiary' as const
      }[row.getValue('status') as string]

      return h(B24Badge, { class: 'capitalize', color }, () =>
        row.getValue('status')
      )
    }
  },
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => {
      // Determine target path: details page for standalone mode, slider for frame mode
      const detailsPath = row.original.detailsPath || `/deal/${row.original.id}`

      // If in Bitrix24 frame and editPath exists, open slider
      if (isUseB24.value && row.original.editPath) {
        return h(B24Link, {
          to: row.original.editPath,
          isAction: true,
          onClick: (e: Event) => {
            e.preventDefault()
            openDeal(row.original)
          },
        }, {
          default: () => row.original.title
        })
      }

      // Otherwise navigate to details page
      return h(B24Link, {
        to: detailsPath,
        isAction: false,
        onClick: (e: Event) => {
          e.preventDefault()
          router.push(detailsPath)
        },
      }, {
        default: () => row.original.title
      })
    }
  },
  {
    accessorKey: 'amount',
    header: () => h('div', { class: 'text-right' }, 'Amount'),
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue('amount'))
      const currencyId = row.original.currencyId
      return h('div', { class: 'text-right font-(--ui-font-weight-medium)' }, formatCurrency(amount, currencyId))
    }
  }
]

const meta: TableMeta<Sale> = {
  class: {
    tr: (row: Row<Sale>) => {
      if (row.original.status === 'failed') {
        return 'bg-red-600/20'
      }
      // if (row.original.status === 'success') {
      //   return 'bg-green-550/20'
      // }
      return ''
    }
  }
}
</script>

<template>
  <B24Card
    class="base-mode"
    :b24ui="{ root: 'overflow-visible', body: '!px-0 !pt-0 !pb-3' }"
  >
    <!-- @todo: after UI update fix :b24ui -->
    <B24Table
      :loading="isLoading"
      loading-animation="elastic"
      :data="salesData"
      :columns="columns"
      :meta="meta"
      class="shrink-0"
      :b24ui="{
        base: 'table-fixed border-separate border-spacing-0',
        thead: '[&>tr]:[&>th]:h-[45px]',
        tbody: '[&>tr]:last:[&>td]:border-b-0',
        th: 'py-2 border-b border-(--ui-color-divider-default)',
        td: 'border-b border-(--ui-color-divider-default)',
        separator: 'h-0'
      }"
    />
  </B24Card>
</template>
