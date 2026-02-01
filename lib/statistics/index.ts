import type { HistoryItem, OverallStats } from '@/types'
import { calculateDailyStats } from './daily'
import { calculateDomainStats } from './domain'

/**
 * 计算总体统计数据
 */
export function calculateOverallStats(items: HistoryItem[]): OverallStats {
  if (items.length === 0) {
    return {
      totalVisits: 0,
      totalDomains: 0,
      dateRange: { start: 0, end: 0 },
      mostActiveDay: { date: '', count: 0 },
      topDomain: ''
    }
  }

  // 总访问次数
  const totalVisits = items.reduce((sum, item) => sum + item.visitCount, 0)

  // 唯一域名数量
  const domainSet = new Set(items.map((item) => item.domain))
  const totalDomains = domainSet.size

  // 时间范围
  const times = items.map((item) => item.visitTime)
  const dateRange = {
    start: Math.min(...times),
    end: Math.max(...times)
  }

  // 最活跃的一天
  const dailyStats = calculateDailyStats(items)
  const mostActiveDay = dailyStats.reduce(
    (max, curr) => (curr.count > max.count ? curr : max),
    { date: '', count: 0 }
  )

  // Top 域名
  const domainStats = calculateDomainStats(items)
  const topDomain = domainStats.length > 0 ? domainStats[0].domain : ''

  return {
    totalVisits,
    totalDomains,
    dateRange,
    mostActiveDay,
    topDomain
  }
}

/**
 * 导出所有统计函数
 */
export { calculateDailyStats } from './daily'
export { calculateMonthlyStats } from './monthly'
export { calculateQuarterlyStats } from './quarterly'
export { calculateDomainStats, getTopDomains } from './domain'
export { calculateKeywordStats, getTopKeywords } from './keyword'
export { calculateHourStats } from './hour'
