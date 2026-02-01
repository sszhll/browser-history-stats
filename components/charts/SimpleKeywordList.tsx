'use client'

import React from 'react'
import type { WordCloudData } from '@/types'

interface SimpleKeywordListProps {
  data: WordCloudData[]
  height?: number
}

const COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6',
  '#06b6d4', '#6366f1', '#f43f5e', '#22c55e', '#eab308'
]

export function SimpleKeywordList({ data, height = 400 }: SimpleKeywordListProps) {
  if (!data || data.length === 0) {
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

  // 归一化字体大小
  const maxValue = Math.max(...data.map(d => d.value))
  const minValue = Math.min(...data.map(d => d.value))

  return (
    <div
      className="w-full overflow-y-auto p-4"
      style={{ height: `${height}px` }}
    >
      <div className="flex flex-wrap gap-3 justify-center">
        {data.map((item, index) => {
          const normalized = maxValue > minValue
            ? (item.value - minValue) / (maxValue - minValue)
            : 0.5
          const fontSize = 12 + normalized * 36 // 12px - 48px
          const color = COLORS[index % COLORS.length]

          return (
            <div
              key={`${item.text}-${index}`}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 hover:scale-105 transition-transform cursor-default"
              style={{
                borderLeft: `3px solid ${color}`
              }}
            >
              <span
                className="font-semibold"
                style={{
                  fontSize: `${fontSize}px`,
                  color: color
                }}
              >
                {item.text}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {item.value}次
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
