import { ref, readonly } from 'vue'
import { parseServiceListQuery } from '../utils/serviceListQuery'
import { fetchServices } from '../apis/fetchServices'
import type { ServiceFilters, ServiceSorting } from '../types'
import type { ServiceListItem, ServicePageSize } from '@orbit/schema'

export function useServiceList() {
  const filters = ref<ServiceFilters>()
  const sorting = ref<ServiceSorting>()
  const page = ref<number>(1)
  const pageSize = ref<ServicePageSize>()
  const services = ref<ServiceListItem[]>([])
  const total = ref(0)
  const isLoading = ref(false)
  const isError = ref(false)
  const isUpdating = ref(false)

  const retry = () => {}

  return {
    filters,
    sorting,
    page,
    pageSize,
    services: readonly(services),
    total: readonly(total),
    isLoading: readonly(isLoading),
    isError: readonly(isError),
    isUpdating: readonly(isUpdating),
    retry,
  }
}
