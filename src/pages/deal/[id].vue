<script setup lang="ts">
import type { B24Frame } from '@bitrix24/b24jssdk'
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useB24 } from '../../composables/useB24'
import { useDealDetails } from '../../composables/useDealDetails'
import ArrowLeftIcon from '@bitrix24/b24icons-vue/outline/ArrowLeftLIcon'
import EditIcon from '@bitrix24/b24icons-vue/outline/EditLIcon'
import CalendarIcon from '@bitrix24/b24icons-vue/outline/CalendarIcon'
import UserIcon from '@bitrix24/b24icons-vue/outline/UserProfileIcon'
import CompanyIcon from '@bitrix24/b24icons-vue/outline/CompanyIcon'
import LeadIcon from '@bitrix24/b24icons-vue/outline/LeadIcon'
import InfoCircleIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import PercentIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import WalletIcon from '@bitrix24/b24icons-vue/outline/WalletIcon'
import CategoryIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import TypeIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import SourceIcon from '@bitrix24/b24icons-vue/outline/DeveloperResourcesIcon'
import DescriptionIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import CloudErrorIcon from '@bitrix24/b24icons-vue/main/CloudErrorIcon'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const b24Instance = useB24()
const {
  dealDetails,
  isLoading,
  hasError,
  errorMessage,
  loadDealDetails,
  openDealDetails,
  formatDateLocalized,
  formatProbabilityLocalized,
  truncateTextLocalized,
  isUseB24
} = useDealDetails()

const $b24 = b24Instance.get() as B24Frame

const dealId = computed(() => {
  const id = route.params.id
  return typeof id === 'string' ? parseInt(id, 10) : Array.isArray(id) ? parseInt(id[0], 10) : NaN
})

const page = computed(() => ({
  title: t('page.dealDetails.seo.title', { id: dealId.value })
}))

const isValidId = computed(() => !isNaN(dealId.value))

// Load deal details when component mounts or ID changes
onMounted(async () => {
  if (!isValidId.value) return
  await loadDealDetails(dealId.value)
})

// Set page title in Bitrix24 frame
async function initPage() {
  if (!isUseB24.value) return
  $b24.parent.setTitle(page.value.title)
}

await initPage()

// Handle edit button click
async function handleEdit() {
  if (!isUseB24.value || !dealDetails.value) return
  await openDealDetails(dealDetails.value.id)
}

// Handle back button click
function handleBack() {
  router.back()
}
</script>

<template>
  <B24DashboardPanel
    id="deal-details"
    :b24ui="{
      root: 'lg:not-last:border-0',
      body: 'p-4 scrollbar-transparent'
    }"
  >
    <template #header>
      <B24DashboardNavbar
        :title="page.title"
        :b24ui="{
          root: 'ps-2 lg:ps-4 border-0',
          title: 'text-[length:25px] bitrix-mobile:text-[length:18px] font-medium text-(--ui-color-base-1)'
        }"
      >
        <template #leading>
          <B24Button
            :icon="ArrowLeftIcon"
            color="air-tertiary-no-accent"
            size="sm"
            @click="handleBack"
          >
            {{ t('page.dealDetails.buttons.back') }}
          </B24Button>
        </template>
        <template #trailing>
          <B24Button
            v-if="isUseB24 && dealDetails"
            :icon="EditIcon"
            color="air-primary"
            size="sm"
            @click="handleEdit"
          >
            {{ t('page.dealDetails.buttons.edit') }}
          </B24Button>
        </template>
      </B24DashboardNavbar>
    </template>

    <template #body>
      <!-- Loading state -->
      <B24Card v-if="isLoading" class="p-8 text-center">
        <B24Loader animation="elastic" />
        <p class="mt-4 text-(--ui-color-text-secondary)">
          {{ t('page.dealDetails.loading') }}
        </p>
      </B24Card>

      <!-- Error state -->
      <B24Card v-else-if="hasError" class="p-8 text-center" color="air-primary-alert">
        <B24Icon :icon="CloudErrorIcon" size="xl" />
        <h3 class="mt-4 text-lg font-semibold">
          {{ t('page.dealDetails.error.title') }}
        </h3>
        <p class="mt-2 text-(--ui-color-text-secondary)">
          {{ errorMessage }}
        </p>
        <B24Button class="mt-6" @click="loadDealDetails(dealId)">
          {{ t('page.dealDetails.error.retry') }}
        </B24Button>
      </B24Card>

      <!-- Deal details -->
      <div v-else-if="dealDetails" class="space-y-6">
        <!-- Basic Information -->
        <B24Card
          :title="t('page.dealDetails.sections.basicInfo')"
          :icon="InfoCircleIcon"
          :b24ui="{ root: 'p-6' }"
        >
          <B24PageGrid class="lg:grid-cols-2 gap-4">
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.title') }}
              </B24Label>
              <p class="text-lg font-semibold">
                {{ dealDetails.title }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.amount') }}
              </B24Label>
              <p class="text-lg font-semibold flex items-center gap-2">
                <B24Icon :icon="WalletIcon" />
                {{ dealDetails.amount }} {{ dealDetails.currencyId }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.stage') }}
              </B24Label>
              <B24Badge :color="dealDetails.status === 'success' ? 'air-primary-success' : dealDetails.status === 'failed' ? 'air-primary-alert' : 'air-tertiary'">
                {{ dealDetails.stageId }}
              </B24Badge>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.probability') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="PercentIcon" />
                {{ formatProbabilityLocalized(dealDetails.probability) }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.category') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="CategoryIcon" />
                {{ dealDetails.categoryId }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.type') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="TypeIcon" />
                {{ dealDetails.typeId }}
              </p>
            </div>
          </B24PageGrid>
        </B24Card>

        <!-- Contacts -->
        <B24Card
          :title="t('page.dealDetails.sections.contacts')"
          :icon="UserIcon"
          :b24ui="{ root: 'p-6' }"
        >
          <B24PageGrid class="lg:grid-cols-3 gap-4">
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.contact') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="UserIcon" />
                Contact #{{ dealDetails.contactId }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.company') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="CompanyIcon" />
                Company #{{ dealDetails.companyId }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.lead') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="LeadIcon" />
                Lead #{{ dealDetails.leadId }}
              </p>
            </div>
          </B24PageGrid>
        </B24Card>

        <!-- Responsible Persons -->
        <B24Card
          :title="t('page.dealDetails.sections.responsible')"
          :icon="UserIcon"
          :b24ui="{ root: 'p-6' }"
        >
          <B24PageGrid class="lg:grid-cols-3 gap-4">
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.assignedTo') }}
              </B24Label>
              <p>
                {{ dealDetails.assignedByName }} (ID: {{ dealDetails.assignedById }})
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.createdBy') }}
              </B24Label>
              <p>
                User #{{ dealDetails.createdById }}
              </p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.modifiedBy') }}
              </B24Label>
              <p>
                User #{{ dealDetails.modifiedById }}
              </p>
            </div>
          </B24PageGrid>
        </B24Card>

        <!-- Dates -->
        <B24Card
          :title="t('page.dealDetails.sections.dates')"
          :icon="CalendarIcon"
          :b24ui="{ root: 'p-6' }"
        >
          <B24PageGrid class="lg:grid-cols-2 gap-4">
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.beginDate') }}
              </B24Label>
              <p>{{ formatDateLocalized(dealDetails.begindate) }}</p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.closeDate') }}
              </B24Label>
              <p>{{ dealDetails.closedate ? formatDateLocalized(dealDetails.closedate) : t('page.dealDetails.labels.notClosed') }}</p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.dateCreate') }}
              </B24Label>
              <p>{{ formatDateLocalized(dealDetails.dateCreate) }}</p>
            </div>
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.dateModify') }}
              </B24Label>
              <p>{{ formatDateLocalized(dealDetails.dateModify) }}</p>
            </div>
          </B24PageGrid>
        </B24Card>

        <!-- Additional Information -->
        <B24Card
          :title="t('page.dealDetails.sections.additionalInfo')"
          :icon="InfoCircleIcon"
          :b24ui="{ root: 'p-6' }"
        >
          <B24PageGrid class="lg:grid-cols-2 gap-4">
            <div>
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.source') }}
              </B24Label>
              <p class="flex items-center gap-2">
                <B24Icon :icon="SourceIcon" />
                {{ dealDetails.sourceId }}: {{ dealDetails.sourceDescription }}
              </p>
            </div>
            <div class="lg:col-span-2">
              <B24Label class="mb-1">
                {{ t('page.dealDetails.labels.description') }}
              </B24Label>
              <p class="flex items-start gap-2">
                <B24Icon :icon="DescriptionIcon" class="mt-1" />
                <span>{{ truncateTextLocalized(dealDetails.description, 200) }}</span>
              </p>
            </div>
          </B24PageGrid>
        </B24Card>
      </div>

      <!-- No deal found -->
      <B24Card v-else class="p-8 text-center">
        <B24Icon :icon="CloudErrorIcon" size="xl" />
        <h3 class="mt-4 text-lg font-semibold">
          {{ t('page.dealDetails.notFound.title') }}
        </h3>
        <p class="mt-2 text-(--ui-color-text-secondary)">
          {{ t('page.dealDetails.notFound.message', { id: dealId }) }}
        </p>
        <B24Button class="mt-6" @click="handleBack">
          {{ t('page.dealDetails.buttons.backToList') }}
        </B24Button>
      </B24Card>
    </template>
  </B24DashboardPanel>
</template>