'use client'

import { useEffect, useState } from 'react'
import { calculateOverallStats, calculateDailyStats, calculateMonthlyStats, calculateQuarterlyStats, calculateDomainStats, calculateKeywordStats, calculateHourStats } from '@/lib/statistics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LineChart } from '@/components/charts/LineChart'
import { BarChart } from '@/components/charts/BarChart'
import { PieChart } from '@/components/charts/PieChart'
import { SimpleKeywordList } from '@/components/charts/SimpleKeywordList'
import { Heatmap } from '@/components/charts/Heatmap'
import type { HistoryItem, OverallStats } from '@/types'
import { formatDate, formatNumber } from '@/lib/utils'

export default function Home() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [overallStats, setOverallStats] = useState<OverallStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasData, setHasData] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [timeFilter, setTimeFilter] = useState<'all' | '7d' | '30d' | '90d' | '1y'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  // 默认使用简单列表视图，因为 react-wordcloud 与 React 19 不兼容
  const [useSimpleKeywordView, setUseSimpleKeywordView] = useState(true)

  useEffect(() => {
    console.log('[App Debug] Component mounted')
    console.log('[App Debug] Has chrome runtime:', typeof chrome !== 'undefined')
    console.log('[App Debug] Has window.addEventListener:', typeof window.addEventListener === 'function')

    // 监听 content script 注入的数据
    const handleHistoryData = (event: Event) => {
      console.log('[App Debug] historyDataReady event fired:', event)
      const customEvent = event as CustomEvent
      const data = customEvent.detail
      console.log('[App Debug] Received data:', data)

      if (data && data.items && Array.isArray(data.items)) {
        console.log('[App Debug] Setting items:', data.items.length)
        setItems(data.items)
        setHasData(true)
        setOverallStats(calculateOverallStats(data.items))
        setLoading(false)
      } else {
        console.log('[App Debug] Invalid data format:', data)
        setLoading(false)
      }
    }

    // 监听自定义事件
    window.addEventListener('historyDataReady', handleHistoryData)
    console.log('[App Debug] Added historyDataReady listener')

    // 检查是否已经有数据（通过 window 对象）
    if ((window as any).__historyData__ && (window as any).__historyData__.items) {
      const existingData = (window as any).__historyData__.items
      console.log('[App Debug] Found existing data in window:', existingData.length)
      setItems(existingData)
      setHasData(true)
      setOverallStats(calculateOverallStats(existingData))
      setLoading(false)
    } else {
      console.log('[App Debug] No existing data in window')
      // 3秒后如果没有数据，显示未安装扩展
      setTimeout(() => {
        if (!hasData) {
          setHasData(false)
          setLoading(false)
          console.log('[App Debug] Extension not detected')
        }
      }, 3000)
    }

    return () => {
      window.removeEventListener('historyDataReady', handleHistoryData)
      console.log('[App Debug] Removed historyDataReady listener')
    }
  }, [])

  useEffect(() => {
    console.log('[App Debug] Items state changed:', items.length)
    console.log('[App Debug] Loading state changed:', loading)
    console.log('[App Debug] HasData state changed:', hasData)
  }, [items.length, loading, hasData])

  useEffect(() => {
    if (items.length > 0) {
      const filtered = filterItems(items, timeFilter, searchQuery)
      if (filtered.length > 0) {
        setOverallStats(calculateOverallStats(filtered))
      }
    }
  }, [timeFilter, searchQuery, items])

  const syncFromExtension = async () => {
    if (syncing) return

    setSyncing(true)
    console.log('[App Debug] Sync button clicked, waiting for extension...')

    // 尝试触发 content script 注入
    setTimeout(() => {
      setSyncing(false)
    }, 1000)
  }

  const loadFromFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)

      if (data.items && Array.isArray(data.items)) {
        console.log('[App Debug] Loaded from file:', data.items.length, 'items')
        setItems(data.items)
        setHasData(true)
        setOverallStats(calculateOverallStats(data.items))

        // 保存到 window 对象，方便后续使用
        ;(window as any).__historyData__ = {
          items: data.items,
          timestamp: Date.now()
        }
      } else {
        alert('文件格式不正确，请确保是从扩展导出的 JSON 文件')
      }
    } catch (error) {
      console.error('加载文件失败:', error)
      alert('加载文件失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const filterItems = (allItems: HistoryItem[], filter: string, query: string): HistoryItem[] => {
    let filtered = allItems

    if (filter !== 'all') {
      const now = Date.now()
      const days = {
        '7d': 7,
        '30d': 30,
        '90d': 90,
        '1y': 365
      }[filter]!
      const startTime = now - days * 24 * 60 * 60 * 1000
      filtered = filtered.filter(item => item.visitTime >= startTime)
    }

    if (query) {
      const q = query.toLowerCase()
      filtered = filtered.filter(
        item => item.title.toLowerCase().includes(q) || item.url.toLowerCase().includes(q)
      )
    }

    return filtered
  }

  const getFilteredItems = (): HistoryItem[] => {
    return filterItems(items, timeFilter, searchQuery)
  }

  const clearData = async () => {
    if (confirm('确定要清空所有历史数据吗？此操作不可撤销。')) {
      setItems([])
      setOverallStats(null)
      setHasData(false)
      delete (window as any).__historyData__
      localStorage.removeItem('historyData')
      console.log('[App Debug] Data cleared')
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">加载数据中...</p>
          </div>
        </div>
      </main>
    )
  }

  if (!hasData) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <header className="mb-8 text-center">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
              浏览器历史统计
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              统计和分析你的浏览器历史记录
            </p>
          </header>

          <div className="max-w-2xl mx-auto">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle className="text-center">开始使用</CardTitle>
                <CardDescription className="text-center">
                  请选择一种方式加载历史记录
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-700 dark:text-slate-300">方式一：从文件加载（推荐）</h3>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-600 dark:text-green-400 font-semibold text-sm">1</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">点击扩展图标，点击"导出到文件"</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-600 dark:text-green-400 font-semibold text-sm">2</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">选择保存位置，下载 history_data.json</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-600 dark:text-green-400 font-semibold text-sm">3</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">点击下方"从文件加载"按钮</span>
                  </div>
                  <div className="pt-2">
                    <label htmlFor="file-upload" className="block w-full">
                      <Input
                        id="file-upload"
                        type="file"
                        accept=".json"
                        onChange={loadFromFile}
                        className="cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-200 dark:border-slate-700" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-slate-800 px-2 text-slate-500">或</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-700 dark:text-slate-300">方式二：从扩展同步</h3>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">1</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">点击浏览器工具栏中的扩展图标</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">2</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">点击"同步历史记录"按钮</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">3</span>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">刷新此页面</span>
                  </div>
                  <Button onClick={syncFromExtension} disabled={syncing} className="w-full">
                    {syncing ? '同步中...' : '从扩展获取数据'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    )
  }

  const filteredItems = getFilteredItems()
  const stats = overallStats ? calculateOverallStats(filteredItems) : null
  const dailyStats = calculateDailyStats(filteredItems)
  const monthlyStats = calculateMonthlyStats(filteredItems)
  const quarterlyStats = calculateQuarterlyStats(filteredItems)
  const domainStats = calculateDomainStats(filteredItems).slice(0, 15)
  const keywordStats = calculateKeywordStats(filteredItems).slice(0, 50)
  const hourStats = calculateHourStats(filteredItems)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* 页面头部 */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                浏览器历史统计
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                统计和分析你的浏览器历史记录
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={syncFromExtension} disabled={syncing}>
                {syncing ? '同步中...' : '刷新数据'}
              </Button>
              <Button variant="destructive" onClick={clearData}>
                清空数据
              </Button>
            </div>
          </div>
        </header>

        {/* 统计卡片 */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>总访问次数</CardDescription>
              </CardHeader>
              <CardContent>
                <CardTitle className="text-3xl">{formatNumber(stats.totalVisits)}</CardTitle>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>访问域名数</CardDescription>
              </CardHeader>
              <CardContent>
                <CardTitle className="text-3xl">{formatNumber(stats.totalDomains)}</CardTitle>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>最活跃一天</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <CardTitle className="text-xl">{stats.mostActiveDay.date}</CardTitle>
                  <p className="text-sm text-slate-500">{formatNumber(stats.mostActiveDay.count)} 次访问</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>最常访问</CardDescription>
              </CardHeader>
              <CardContent>
                <CardTitle className="text-xl truncate" title={stats.topDomain}>
                  {stats.topDomain || '-'}
                </CardTitle>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 图表 */}
        <Tabs defaultValue="time" className="space-y-6">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="time">时间分析</TabsTrigger>
            <TabsTrigger value="domain">域名分析</TabsTrigger>
            <TabsTrigger value="keyword">关键词</TabsTrigger>
            <TabsTrigger value="heatmap">时段分析</TabsTrigger>
          </TabsList>

          {/* 时间分析 */}
          <TabsContent value="time" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>每日访问趋势</CardTitle>
                </CardHeader>
                <CardContent>
                  <LineChart
                    data={dailyStats.slice(-30)}
                    xKey="date"
                    yKey="count"
                    height={300}
                  />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>每月访问统计</CardTitle>
                </CardHeader>
                <CardContent>
                  <BarChart
                    data={monthlyStats.slice(-12)}
                    xKey="label"
                    yKey="count"
                    height={300}
                  />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>季度访问分布</CardTitle>
              </CardHeader>
                <CardContent>
                  <BarChart
                    data={quarterlyStats}
                    xKey="label"
                    yKey="count"
                    height={300}
                    color="#8b5cf6"
                  />
                </CardContent>
            </Card>
          </TabsContent>

          {/* 域名分析 */}
          <TabsContent value="domain" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top 15 域名访问量</CardTitle>
                </CardHeader>
                <CardContent>
                  <BarChart
                    data={domainStats}
                    xKey="domain"
                    yKey="count"
                    height={400}
                    horizontal
                  />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>域名分布</CardTitle>
                </CardHeader>
                <CardContent>
                  <PieChart
                    data={domainStats.slice(0, 8)}
                    nameKey="domain"
                    dataKey="count"
                    height={400}
                    innerRadius={40}
                    outerRadius={120}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 关键词 */}
          <TabsContent value="keyword">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>搜索关键词</CardTitle>
                    <CardDescription>从搜索 URL 中提取的关键词</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <SimpleKeywordList
                  data={keywordStats.map(k => ({ text: k.keyword, value: k.count }))}
                  height={400}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* 时段分析 */}
          <TabsContent value="heatmap">
            <Card>
              <CardHeader>
                <CardTitle>访问时段热力图</CardTitle>
                <CardDescription>按星期和小时分布的访问热力图</CardDescription>
              </CardHeader>
              <CardContent>
                <Heatmap
                  data={hourStats}
                  height={400}
                  maxCount={Math.max(...hourStats.map(h => h.count))}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
