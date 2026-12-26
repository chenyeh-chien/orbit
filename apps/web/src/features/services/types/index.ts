import type { ServiceListQuery } from '@orbit/schema'

/** 篩選條件。沒有值代表「全部」 */
export type ServiceFilters = Pick<ServiceListQuery, 'status' | 'type' | 'project' | 'q'>

export type ServiceSorting = Pick<ServiceListQuery, 'sort' | 'order'>
