/** 資料來源：示範資料或真實資料 */
export type DataMode = 'demo' | 'live'

// 訪客固定在示範模式。Owner 的切換等角色權限完成後再做
export const dataMode: DataMode = 'demo'

export { demoDataSize } from './demoDataSize'
export type { DemoDataSize } from './demoDataSize'
