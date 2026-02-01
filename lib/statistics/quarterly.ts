import type { HistoryItem, QuarterlyStats } from '@/types'

/**
 * 计算季度访问统计
 */
export function calculateQuarterlyStats(items: HistoryItem[]): QuarterlyStats[] {
  const quarterlyMap = new Map<string, number>()

  items.forEach((item) => {
    const date = new Date(item.visitTime)
    const year = date.getFullYear()
    const quarter = Math.floor(date.getMonth() / 3) + 1 // 1-4
    const key = `${year}-Q${quarter}`
    const count = quarterlyMap.get(key) || 0
    quarterlyMap.set(key, count + item.visitCount)
  })

  // 转换为数组并按日期排序
  const stats: QuarterlyStats[] = Array.from(quarterlyMap.entries())
    .map(([key, count]) => {
      const [year, quarter] = key.split('-Q').map((v, i) =>
        i === 0 ? Number(v) : Number(v)
      )
      return {
        year,
        quarter,
        count,
        label: `${year}年Q${quarter}`
      }
    })
    .sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return a.quarter - b.quarter
    })

  return stats
}
