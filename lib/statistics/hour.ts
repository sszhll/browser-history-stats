import type { HistoryItem, HourStats } from '@/types'

/**
 * 计算时段访问统计（0-23 小时）
 */
export function calculateHourStats(items: HistoryItem[]): HourStats[] {
  const hourMap = new Map<number, number>()

  // 初始化 0-23 小时的计数器
  for (let i = 0; i < 24; i++) {
    hourMap.set(i, 0)
  }

  items.forEach((item) => {
    const date = new Date(item.visitTime)
    const hour = date.getHours()
    const count = hourMap.get(hour) || 0
    hourMap.set(hour, count + item.visitCount)
  })

  // 转换为数组
  const stats: HourStats[] = Array.from(hourMap.entries())
    .map(([hour, count]) => ({ hour, count }))

  return stats
}
