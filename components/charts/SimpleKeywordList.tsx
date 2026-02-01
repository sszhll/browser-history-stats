'use client'

import React from 'react'
import type { WordCloudData } from '@/types'
import { CHART_COLORS } from './config'

interface SimpleKeywordListProps {
  data: WordCloudData[]
  height?: number
}

export function SimpleKeywordList({ data, height = 400 }: SimpleKeywordListProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center w-full"
        style={{ height: `${height}px` }}
      >
        <div className="text-center text-[rgb(var(--text-tertiary))]">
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
          const fontSize = 12 + normalized * 24 // 12px - 36px

          return (
            <div
              key={`${item.text}-${index}`}
              className="
                inline-flex items-center gap-2
                px-4 py-2
                bg-transparent
                border border-[rgba(var(--border-normal))]
                rounded-full
                transition-all duration-300
                hover:bg-primary
                hover:text-[rgb(var(--bg-primary))]
                hover:border-primary
                hover:-translate-y-1
                cursor-default
              "
            >
              <span
                className="font-medium"
                style={{ fontSize: `${fontSize}px` }}
              >
                {item.text}
              </span>
              <span className="text-xs opacity-60 tabular-nums">
                {item.value}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
