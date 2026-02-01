import type { HistoryItem, MonthlyStats } from '@/types'

const MONTH_LABELS = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月'
]

/**
 * 计算每月访问统计
 */
export function calculateMonthlyStats(items: HistoryItem[]): MonthlyStats[] {
  const monthlyMap = new Map<string, number>()

  items.forEach((item) => {
    const date = new Date(item.visitTime)
    const year = date.getFullYear()
    const month = date.getMonth() + 1 // 1-12
    const key = `${year}-${month.toString().padStart(2, '0')}`
    const count = monthlyMap.get(key) || 0
    monthlyMap.set(key, count + item.visitCount)
  })

  // 转换为数组并按日期排序
  const stats: MonthlyStats[] = Array.from(monthlyMap.entries())
    .map(([key, count]) => {
      const [year, month] = key.split('-').map(Number)
      return {
        year,
        month,
        count,
        label: `${year}年${MONTH_LABELS[month - 1]}`
      }
    })
    .sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return a.month - b.month
    })

  return stats
}
