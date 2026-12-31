import type { ServiceListQuery, ServiceListResponse } from '@orbit/schema'

export function fetchServices(
  query: ServiceListQuery,
  signal: AbortSignal,
): Promise<ServiceListResponse> {}
