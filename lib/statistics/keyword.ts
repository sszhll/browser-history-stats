import type { HistoryItem, KeywordStats } from '@/types'
import { extractSearchKeywords } from '@/lib/utils'

/**
 * 从 URL 中提取搜索关键词的统计
 */
export function calculateKeywordStats(items: HistoryItem[]): KeywordStats[] {
  const keywordMap = new Map<string, number>()

  items.forEach((item) => {
    const keywords = extractSearchKeywords(item.url)
    keywords.forEach((keyword) => {
      if (keyword && keyword.length > 1) {
        const normalizedKeyword = keyword.toLowerCase().trim()
        const count = keywordMap.get(normalizedKeyword) || 0
        keywordMap.set(normalizedKeyword, count + item.visitCount)
      }
    })
  })

  // 转换为数组并按频率降序排序
  const stats: KeywordStats[] = Array.from(keywordMap.entries())
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count)

  return stats
}

/**
 * 获取 Top N 关键词
 */
export function getTopKeywords(items: HistoryItem[], n: number = 50): KeywordStats[] {
  return calculateKeywordStats(items).slice(0, n)
}
