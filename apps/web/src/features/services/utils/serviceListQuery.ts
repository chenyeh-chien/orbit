import type {
  ServiceListQuery,
} from '@orbit/schema'

export function parseServiceListQuery(query: LocationQuery): ServiceListQuery {}

export function toLocationQuery(query: ServiceListQuery): LocationQueryRaw {}
