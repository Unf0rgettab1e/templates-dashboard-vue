import type { B24Frame } from '@bitrix24/b24jssdk'
import type { DealDetails } from '../../types'
import { ref, shallowRef, computed } from 'vue'
import { createSharedComposable } from '@vueuse/core'
import { useB24 } from '../useB24'
import CloudErrorIcon from '@bitrix24/b24icons-vue/main/CloudErrorIcon'
import { fetchDealDetails, openDealDetails } from './api'
import { getMockDealDetails } from './mocks'
import { formatDateLocal, formatDateShort, formatProbability, truncateText } from './formatters'
import * as locales from '@bitrix24/b24ui-nuxt/locale'
import { getCurrentLocale } from '../../i18n'

const _useDealDetails = () => {
  const toast = useToast()

  // ------------------------------------------------------------------------
  // States
  // ------------------------------------------------------------------------
  const dealDetails = shallowRef<DealDetails | null>(null)
  const loading = ref<boolean>(false)
  const error = ref<Error | null>(null)

  // ------------------------------------------------------------------------
  // Bitrix24
  // ------------------------------------------------------------------------
  const b24Instance = useB24()
  const $logger = b24Instance.buildLogger('useDealDetails')
  const $b24 = b24Instance.get() as B24Frame
  const isUseB24 = computed<boolean>(() => b24Instance.isInit())

  // ------------------------------------------------------------------------
  // Locale
  // ------------------------------------------------------------------------
  const localeCode = computed(() => {
    const code = getCurrentLocale()
    const localeKey = code as keyof typeof locales
    return locales[localeKey]?.locale || 'en-US'
  })

  // ------------------------------------------------------------------------
  // Formatters (linked to current locale)
  // ------------------------------------------------------------------------
  const formatDateLocalized = (dateString: string): string => {
    return formatDateLocal(dateString, localeCode.value)
  }

  const formatDateShortLocalized = (dateString: string): string => {
    return formatDateShort(dateString, localeCode.value)
  }

  const formatProbabilityLocalized = (probability: number): string => {
    return formatProbability(probability)
  }

  const truncateTextLocalized = (text: string, maxLength: number = 100): string => {
    return truncateText(text, maxLength)
  }

  // ------------------------------------------------------------------------
  // Data loading
  // ------------------------------------------------------------------------
  /**
   * Loads deal details by ID.
   *
   * @param id - Deal ID
   */
  async function loadDealDetails(id: number): Promise<void> {
    try {
      loading.value = true
      error.value = null

      if (!isUseB24.value) {
        // Mock data in standalone mode
        dealDetails.value = await getMockDealDetails(id, 'USD')
        return
      }

      // Real data from Bitrix24 REST API
      dealDetails.value = await fetchDealDetails($b24, id)
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(`${err}`)
      $logger.error('Error loading deal details', { error: err })

      toast.add({
        title: 'Error',
        description: error.value.message,
        color: 'air-primary-alert',
        icon: CloudErrorIcon
      })
    } finally {
      loading.value = false
    }
  }

  /**
   * Opens deal details in Bitrix24 slider (only in frame mode).
   *
   * @param id - Deal ID
   */
  async function openDealDetailsHandler(id: number): Promise<void> {
    if (!isUseB24.value) return
    await openDealDetails($b24, id)
  }

  // ------------------------------------------------------------------------
  // Computed properties for template
  // ------------------------------------------------------------------------
  const isLoading = computed(() => loading.value)
  const hasError = computed(() => error.value !== null)
  const errorMessage = computed(() => error.value?.message || '')

  // ------------------------------------------------------------------------
  // Return value
  // ------------------------------------------------------------------------
  return {
    // State
    dealDetails,
    isLoading,
    hasError,
    errorMessage,

    // Formatters
    formatDateLocalized,
    formatDateShortLocalized,
    formatProbabilityLocalized,
    truncateTextLocalized,

    // Actions
    loadDealDetails,
    openDealDetails: openDealDetailsHandler,

    // Helpers
    isUseB24
  }
}

/**
 * Export a shared composable for use in multiple components.
 */
export const useDealDetails = createSharedComposable(_useDealDetails)
