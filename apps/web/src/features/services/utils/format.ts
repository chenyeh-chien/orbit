/** 沒有回應時間（連線失敗或逾時）顯示「—」 */
export function formatResponseTime(responseTimeMs: number | null): string {
  if (responseTimeMs === null) return '—'
  return `${Math.round(responseTimeMs).toLocaleString('zh-TW')} ms`
}

export function formatUptime(uptime: number): string {
  // 只要曾經中斷就不顯示 100%，避免 99.996 四捨五入後看起來像從未中斷
  const value = uptime < 100 ? Math.min(uptime, 99.99) : uptime
  return `${value.toFixed(2)}%`
}
