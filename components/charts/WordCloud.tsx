'use client'

import React, { useMemo } from 'react'
import type { WordCloudData } from '@/types'

interface WordCloudProps {
  data: WordCloudData[]
  width?: number
  height?: number
  minSize?: number
  maxSize?: number
  colors?: string[]
  fontFamily?: string
}

const DEFAULT_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6',
  '#06b6d4', '#6366f1', '#f43f5e', '#22c55e', '#eab308'
]

export function WordCloud({
  data,
  width = 600,
  height = 400,
  minSize = 12,
  maxSize = 60,
  colors = DEFAULT_COLORS,
  fontFamily = 'Inter, sans-serif'
}: WordCloudProps) {
  // 确保 colors 数组有效
  const validColors = colors && colors.length > 0 ? colors : DEFAULT_COLORS

  // 归一化数据到字体大小
  const normalizedData = useMemo(() => {
    if (!data || data.length === 0) return []

    const values = data.map(d => d.value).filter(v => v > 0)
    if (values.length === 0) return []

    const maxValue = Math.max(...values)
    const minValue = Math.min(...values)

    return data
      .filter(item => item.text && item.value > 0)
      .map(item => {
        let size = minSize
        if (maxValue > minValue) {
          const normalized = (item.value - minValue) / (maxValue - minValue)
          size = minSize + normalized * (maxSize - minSize)
        }
        return {
          text: item.text,
          value: Math.round(size)
        }
      })
  }, [data, minSize, maxSize])

  // 如果没有数据，显示提示
  if (!normalizedData || normalizedData.length === 0) {
    return (
      <div
        className="flex items-center justify-center w-full"
        style={{ height: `${height}px` }}
      >
        <div className="text-center text-slate-400">
          <p className="text-lg font-medium mb-2">暂无搜索关键词数据</p>
          <p className="text-sm">关键词会从 Google、Bing、Baidu 等搜索引擎的查询中提取</p>
        </div>
      </div>
    )
  }

  // 动态导入 ReactWordcloud
  const [ReactWordcloud, setReactWordcloud] = React.useState<any>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  React.useEffect(() => {
    import('react-wordcloud')
      .then((mod) => {
        setReactWordcloud(() => mod.default)
      })
      .catch((err) => {
        console.error('Failed to load react-wordcloud:', err)
        setLoadError(err.message)
      })
  }, [])

  const callbacks = useMemo(() => ({
    getWordColor: (word: any) => {
      const index = Math.abs(word.text.length + word.value) % validColors.length
      return validColors[index]
    },
    getWordTooltip: (word: any) => {
      // 从原始数据中找到对应的 count
      const originalItem = data.find(d => d.text === word.text)
      const count = originalItem ? originalItem.value : word.value
      return `${word.text}: ${count}次`
    }
  }), [validColors, data])

  const options = useMemo(() => ({
    fontFamily,
    fontSizes: [minSize, maxSize],
    rotations: 2,
    rotationAngles: [0, 90] as [number, number],
    scale: 'sqrt' as const,
    spiral: 'archimedean' as const,
    transitionDuration: 1000,
    enableTooltip: true,
    deterministic: false,
    padding: 1
  }), [fontFamily, minSize, maxSize])

  if (loadError) {
    return (
      <div
        className="flex items-center justify-center w-full"
        style={{ height: `${height}px` }}
      >
        <div className="text-center text-red-400">
          <p>词云组件加载失败</p>
          <p className="text-sm mt-2">{loadError}</p>
        </div>
      </div>
    )
  }

  if (!ReactWordcloud) {
    return (
      <div
        className="flex items-center justify-center w-full"
        style={{ height: `${height}px` }}
      >
        <div className="text-slate-400">加载中...</div>
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-center w-full"
      style={{ height: `${height}px` }}
    >
      <ReactWordcloud
        callbacks={callbacks}
        options={options}
        words={normalizedData}
      />
    </div>
  )
}
