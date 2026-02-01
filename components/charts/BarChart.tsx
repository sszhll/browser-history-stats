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
  color = '#3b82f6',
  horizontal = false
}: BarChartProps) {
  const colors = Array.isArray(color) ? color : [color]

  return (
    <ResponsiveContainer width={width} height={height}>
      <RechartsBarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
        <XAxis
          dataKey={horizontal ? yKey : xKey}
          type={horizontal ? 'number' : 'category'}
          className="text-xs"
          tick={{ fill: 'currentColor' }}
          stroke="currentColor"
        />
        <YAxis
          dataKey={horizontal ? xKey : yKey}
          type={horizontal ? 'category' : 'number'}
          tick={{ fill: 'currentColor' }}
          stroke="currentColor"
          width={60}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem'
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
