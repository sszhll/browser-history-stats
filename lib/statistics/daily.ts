import type { HistoryItem, DailyStats } from '@/types'
import { formatDate } from '@/lib/utils'

/**
 * 计算每日访问统计
 */
export function calculateDailyStats(items: HistoryItem[]): DailyStats[] {
  const dailyMap = new Map<string, number>()

  items.forEach((item) => {
    const date = formatDate(item.visitTime)
    const count = dailyMap.get(date) || 0
    dailyMap.set(date, count + item.visitCount)
  })

  // 转换为数组并按日期排序
  const stats: DailyStats[] = Array.from(dailyMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return stats
}
