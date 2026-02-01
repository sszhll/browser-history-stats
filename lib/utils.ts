import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 从 URL 中提取域名
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return url
  }
}

/**
 * 从 URL 中提取搜索关键词
 */
export function extractSearchKeywords(url: string): string[] {
  try {
    const urlObj = new URL(url)
    const keywords: string[] = []

    // 从常见的搜索引擎查询参数中提取
    const queryParams = urlObj.searchParams

    // Google, Bing, DuckDuckGo, Baidu 等
    const q = queryParams.get('q')
    if (q) keywords.push(q)

    // Yahoo
    const p = queryParams.get('p')
    if (p) keywords.push(p)

    return keywords
  } catch {
    return []
  }
}

/**
 * 格式化日期
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

/**
 * 格式化数字
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

/**
 * 获取季度
 */
export function getQuarter(date: Date): number {
  return Math.floor(date.getMonth() / 3) + 1
}

/**
 * 格式化季度
 */
export function formatQuarter(year: number, quarter: number): string {
  return `${year}年Q${quarter}`
}
