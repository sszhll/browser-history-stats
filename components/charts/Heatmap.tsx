'use client'

import React from 'react'

interface HeatmapProps {
  data: Array<{
    hour: number
    count: number
  }>
  width?: number | string
  height?: number
  maxCount?: number
}

// 颜色梯度：从背景色到电光绿
const getColor = (value: number, max: number): string => {
  if (max === 0) return 'rgb(var(--bg-secondary))'
  const ratio = value / max
  // 使用 HSL 实现绿色渐变 (157° = 电光绿的色相)
  const lightness = 95 - ratio * 50  // 95% -> 45%
  const saturation = 70 + ratio * 30 // 70% -> 100%
  return `hsl(157, ${saturation}%, ${lightness}%)`
}

export function Heatmap({
  data,
  width = '100%',
  height = 400,
  maxCount
}: HeatmapProps) {
  // 将数据组织为 7 天 x 24 小时的网格
  const grid = React.useMemo(() => {
    // 创建 7 天 x 24 小时的网格（简化版，假设数据按星期重复）
    // 实际项目中需要根据真实日期组织
    const gridData: number[][] = []
    for (let day = 0; day < 7; day++) {
      gridData.push(new Array(24).fill(0))
    }

    // 简单的映射：只按小时分布（忽略星期）
    data.forEach((item) => {
      if (item.hour >= 0 && item.hour < 24) {
        // 平均分配到每一天
        const avgCount = Math.round(item.count / 7)
        for (let day = 0; day < 7; day++) {
          gridData[day][item.hour] += avgCount
        }
      }
    })

    return gridData
  }, [data])

  const maxValue = maxCount || Math.max(...data.map(d => d.count), 1)

  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const hours = Array.from({ length: 24 }, (_, i) => i)

  const cellSize = Math.min(30, (typeof height === 'number' ? height : 400) / 10)

  return (
    <div className="flex flex-col items-center gap-4" style={{ width }}>
      {/* 图例 */}
      <div className="flex items-center gap-2 text-sm text-[rgb(var(--text-secondary))]">
        <span>少</span>
        <div className="flex gap-1">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <div
              key={i}
              className="w-4 h-4 rounded-sm"
              style={{ backgroundColor: getColor(ratio * maxValue, maxValue) }}
            />
          ))}
        </div>
        <span>多</span>
      </div>

      {/* 热力图 */}
      <div className="flex gap-2">
        {/* 左侧星期标签 */}
        <div className="flex flex-col justify-around text-xs text-[rgb(var(--text-tertiary))]">
          {days.map(day => (
            <div key={day} className="h-7 flex items-center">{day}</div>
          ))}
        </div>

        {/* 热力图网格 */}
        <div
          className="grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(24, ${cellSize}px)`,
            gridTemplateRows: `repeat(7, ${cellSize}px)`
          }}
        >
          {grid.flatMap((row, dayIndex) =>
            row.map((count, hourIndex) => (
              <div
                key={`${dayIndex}-${hourIndex}`}
                className="rounded-sm cursor-pointer transition-all duration-300 hover:scale-125 hover:shadow-glow"
                style={{
                  backgroundColor: getColor(count, maxValue),
                  width: cellSize - 2,
                  height: cellSize - 2
                }}
                title={`${days[dayIndex]} ${hourIndex}:00 - ${hourIndex + 1}:00: ${count}次访问`}
              />
            ))
          )}
        </div>
      </div>

      {/* 底部时间标签 */}
      <div className="flex gap-1 text-xs text-[rgb(var(--text-tertiary))] w-full justify-center">
        {hours.filter(h => h % 3 === 0).map(hour => (
          <div key={hour} className="w-[calc((100%-12px)/8)] text-center">
            {hour}:00
          </div>
        ))}
      </div>
    </div>
  )
}
