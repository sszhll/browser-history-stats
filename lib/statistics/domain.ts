import type { HistoryItem, DomainStats } from '@/types'
import { formatNumber } from '@/lib/utils'

/**
 * 计算域名访问统计
 */
export function calculateDomainStats(items: HistoryItem[]): DomainStats[] {
  const domainMap = new Map<string, number>()

  items.forEach((item) => {
    const count = domainMap.get(item.domain) || 0
    domainMap.set(item.domain, count + item.visitCount)
  })

  const totalCount = items.reduce((sum, item) => sum + item.visitCount, 0)

  // 转换为数组并按访问量降序排序
  const stats: DomainStats[] = Array.from(domainMap.entries())
    .map(([domain, count]) => ({
      domain,
      count,
      percentage: totalCount > 0 ? (count / totalCount) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count)

  return stats
}

/**
 * 获取 Top N 域名
 */
export function getTopDomains(items: HistoryItem[], n: number = 10): DomainStats[] {
  return calculateDomainStats(items).slice(0, n)
}
