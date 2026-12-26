import { useLocalStorage } from '@vueuse/core'

/** 示範模式的資料量：small 是 240 個服務，large 是 1 萬個 */
export type DemoDataSize = 'small' | 'large'

/** 切換後要重新查詢（`queryClient.invalidateQueries()`），畫面才會更新 */
export const demoDataSize = useLocalStorage<DemoDataSize>('orbit-demo-data-size', 'small', {
  serializer: {
    // 儲存的值可能被改過，不認得的一律當成 small
    read: (value) => (value === 'large' ? 'large' : 'small'),
    write: (value) => value,
  },
})
