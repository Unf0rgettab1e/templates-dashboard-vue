/**
 * Formats a date string to localized date format.
 *
 * @param dateString - ISO date string
 * @param locale - Locale code (e.g., 'en-US')
 * @returns Formatted date string
 */
export function formatDateLocal(dateString: string, locale: string): string {
  const date = new Date(dateString)
  return date.toLocaleString(locale, { dateStyle: 'full', timeStyle: 'long' })
}

/**
 * Formats a date string to short date format.
 *
 * @param dateString - ISO date string
 * @param locale - Locale code
 * @returns Short date string
 */
export function formatDateShort(dateString: string, locale: string): string {
  const date = new Date(dateString)
  return date.toLocaleString(locale, { dateStyle: 'short' })
}

/**
 * Formats probability as percentage.
 *
 * @param probability - Probability value (0-100)
 * @returns Formatted percentage string
 */
export function formatProbability(probability: number): string {
  return `${probability}%`
}

/**
 * Truncates long text with ellipsis.
 *
 * @param text - Input text
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function truncateText(text?: string, maxLength: number = 100): string {
  if (!text || text.length <= maxLength) return text || ''
  return (text || '').slice(0, maxLength) + '...'
}
