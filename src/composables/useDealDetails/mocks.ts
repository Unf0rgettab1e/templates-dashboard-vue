import type { DealDetails } from '../../types'
import { generateMockDealDetails } from '../useDealStats/mocks'

/**
 * Returns mock deal details for a given ID.
 *
 * @param id - Deal ID
 * @param currency - Currency code (default USD)
 * @returns Promise with mock DealDetails
 */
export async function getMockDealDetails(id: number, currency: string = 'USD'): Promise<DealDetails> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300))
  return generateMockDealDetails(id, currency)
}