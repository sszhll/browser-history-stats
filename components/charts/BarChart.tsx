'use client'

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'
import type { ChartDataPoint } from '@/types'
import { CHART_COLORS, CHART_THEME } from './config'

interface BarChartProps {
  data: ChartDataPoint[]
  xKey: string
  yKey: string
  width?: number | string
  height?: number
  color?: string | string[]
  horizontal?: boolean
}

export function BarChart({
  data,
  xKey,
  yKey,
  width = '100%',
  height = 400,
  color = CHART_COLORS[0],
  horizontal = false
}: BarChartProps) {
  const colors = Array.isArray(color) ? color : CHART_COLORS

  return (
    <ResponsiveContainer width={width} height={height}>
      <RechartsBarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={CHART_THEME.grid.stroke}
          strokeWidth={CHART_THEME.grid.strokeWidth}
        />
        <XAxis
          dataKey={horizontal ? yKey : xKey}
          type={horizontal ? 'number' : 'category'}
          stroke={CHART_THEME.axis.stroke}
          tick={{ fill: CHART_THEME.axis.fill, fontSize: CHART_THEME.axis.fontSize }}
          axisLine={{ strokeWidth: 0.5 }}
        />
        <YAxis
          dataKey={horizontal ? xKey : yKey}
          type={horizontal ? 'category' : 'number'}
          stroke={CHART_THEME.axis.stroke}
          tick={{ fill: CHART_THEME.axis.fill, fontSize: CHART_THEME.axis.fontSize }}
          axisLine={{ strokeWidth: 0.5 }}
          width={60}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: CHART_THEME.tooltip.backgroundColor,
            border: CHART_THEME.tooltip.border,
            borderRadius: CHART_THEME.tooltip.borderRadius,
          }}
        />
        <Bar dataKey={horizontal ? xKey : yKey}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Bar>
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}
