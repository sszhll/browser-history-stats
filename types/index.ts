/**
 * 浏览器历史记录项
 */
export interface HistoryItem {
  id: string
  url: string
  title: string
  domain: string
  visitTime: number // Unix 时间戳（毫秒）
  visitCount: number
  typedCount?: number
  lastVisitTime: number
}

/**
 * 每日统计
 */
export interface DailyStats {
  date: string // YYYY-MM-DD
  count: number
}

/**
 * 每月统计
 */
export interface MonthlyStats {
  year: number
  month: number // 1-12
  count: number
  label: string // "2024年1月"
}

/**
 * 季度统计
 */
export interface QuarterlyStats {
  year: number
  quarter: number // 1-4
  count: number
  label: string // "2024年Q1"
}

/**
 * 域名统计
 */
export interface DomainStats {
  domain: string
  count: number
  percentage: number
}

/**
 * 关键词统计
 */
export interface KeywordStats {
  keyword: string
  count: number
}

/**
 * 时段统计
 */
export interface HourStats {
  hour: number // 0-23
  count: number
}

/**
 * 总体统计数据
 */
export interface OverallStats {
  totalVisits: number
  totalDomains: number
  dateRange: {
    start: number
    end: number
  }
  mostActiveDay: {
    date: string
    count: number
  }
  topDomain: string
}

/**
 * 时间范围筛选
 */
export interface TimeRange {
  start: number
  end: number
}

/**
 * 图表数据类型
 */
export type ChartDataPoint = {
  [key: string]: string | number
}

/**
 * 词云数据
 */
export interface WordCloudData {
  text: string
  value: number
}

/**
 * 数据同步状态
 */
export enum SyncStatus {
  IDLE = 'idle',
  SYNCING = 'syncing',
  COMPLETED = 'completed',
  ERROR = 'error',
}

/**
 * 数据同步进度
 */
export interface SyncProgress {
  status: SyncStatus
  total: number
  processed: number
  percentage: number
  error?: string
}

/**
 * 数据库配置
 */
export interface DBConfig {
  dbName: string
  dbVersion: number
  storeName: string
}

/**
 * 历史记录查询选项
 */
export interface HistoryQueryOptions {
  timeRange?: TimeRange
  domain?: string
  keyword?: string
  limit?: number
  offset?: number
}
