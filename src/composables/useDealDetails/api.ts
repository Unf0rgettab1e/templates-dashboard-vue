import type { B24Frame } from '@bitrix24/b24jssdk'
import type { DealDetails } from '../../types'
import { Text } from '@bitrix24/b24jssdk'

/**
 * Fetches detailed deal information from Bitrix24 REST API.
 *
 * @param b24 - B24Frame instance for executing queries
 * @param id - Deal ID
 * @returns Promise with DealDetails object
 */
export async function fetchDealDetails(b24: B24Frame, id: number): Promise<DealDetails> {
  const response = await b24.callMethod('crm.deal.get', { id })
  const result = response.getData()
  if (!result) {
    throw new Error('No data received from API')
  }
  if ('error' in result) {
    throw new Error(String(result.error))
  }
  const deal = result.result as {
    ID: string
    TITLE: string
    STAGE_ID: string
    STAGE_SEMANTIC_ID: 'P' | 'S' | 'F'
    CATEGORY_ID: string
    TYPE_ID: string
    PROBABILITY: number
    OPPORTUNITY: number
    CURRENCY_ID: string
    ASSIGNED_BY_ID: string
    CONTACT_ID: string
    COMPANY_ID: string
    LEAD_ID: string
    BEGINDATE: string
    CLOSEDATE: string | null
    DATE_CREATE: string
    DATE_MODIFY: string
    CREATED_BY_ID: string
    MODIFIED_BY_ID: string
    SOURCE_ID: string
    SOURCE_DESCRIPTION: string
    DESCRIPTION: string
  }

  // Map stage semantic ID to status
  const status = deal.STAGE_SEMANTIC_ID === 'P' ? 'processing' : deal.STAGE_SEMANTIC_ID === 'S' ? 'success' : 'failed'

  return {
    id: parseInt(deal.ID, 10),
    begindate: Text.toDateTime(deal.BEGINDATE).toJSDate().toISOString(),
    closedate: deal.CLOSEDATE ? Text.toDateTime(deal.CLOSEDATE).toJSDate().toISOString() : null,
    stageSemanticId: deal.STAGE_SEMANTIC_ID,
    status,
    title: deal.TITLE,
    amount: deal.OPPORTUNITY,
    currencyId: deal.CURRENCY_ID,
    editPath: b24.slider.getUrl(`/crm/deal/details/${deal.ID}/`).toString(),
    detailsPath: `/deal/${deal.ID}`,
    stageId: deal.STAGE_ID,
    categoryId: deal.CATEGORY_ID,
    typeId: deal.TYPE_ID,
    probability: deal.PROBABILITY,
    assignedById: parseInt(deal.ASSIGNED_BY_ID, 10),
    assignedByName: '', // Need separate call to get user name
    contactId: parseInt(deal.CONTACT_ID, 10),
    companyId: parseInt(deal.COMPANY_ID, 10),
    leadId: parseInt(deal.LEAD_ID, 10),
    description: deal.DESCRIPTION,
    dateCreate: Text.toDateTime(deal.DATE_CREATE).toJSDate().toISOString(),
    dateModify: Text.toDateTime(deal.DATE_MODIFY).toJSDate().toISOString(),
    createdById: parseInt(deal.CREATED_BY_ID, 10),
    modifiedById: parseInt(deal.MODIFIED_BY_ID, 10),
    sourceId: deal.SOURCE_ID,
    sourceDescription: deal.SOURCE_DESCRIPTION
  }
}

/**
 * Opens a deal details in Bitrix24 slider.
 *
 * @param b24 - B24Frame instance
 * @param id - Deal ID
 * @returns A promise that resolves after the slider is closed.
 */
export function openDealDetails(b24: B24Frame, id: number) {
  return b24.slider.openPath(b24.slider.getUrl(`/crm/deal/details/${id}/`))
}