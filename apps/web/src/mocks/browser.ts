import { watch } from 'vue'
import { setupWorker } from 'msw/browser'

import { demoDataSize } from '@/shared/data-mode'
import type { DemoDataSize } from '@/shared/data-mode'

import { createServiceDataset, DEMO_DATASET_OPTIONS } from './factories/services'
import { createServiceHandlers } from './handlers/services'

const createHandlers = (size: DemoDataSize) =>
  createServiceHandlers(createServiceDataset(DEMO_DATASET_OPTIONS[size]))

export const worker = setupWorker(...createHandlers(demoDataSize.value))

// sync：切換後立刻重新查詢時，要拿到新的資料
watch(demoDataSize, (size) => worker.resetHandlers(...createHandlers(size)), { flush: 'sync' })
