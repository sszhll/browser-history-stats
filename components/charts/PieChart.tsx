'use client'

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import type { ChartDataPoint } from '@/types'

interface PieChartProps {
  data: ChartDataPoint[]
  nameKey: string
  dataKey: string
  width?: number | string
  height?: number
  colors?: string[]
  innerRadius?: number
  outerRadius?: number
}

const DEFAULT_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6',
  '#06b6d4', '#6366f1', '#f43f5e', '#22c55e', '#eab308'
]

export function PieChart({
  data,
  nameKey,
  dataKey,
  width = '100%',
  height = 400,
  colors = DEFAULT_COLORS,
  innerRadius = 0,
  outerRadius = 80
}: PieChartProps) {
  return (
    <ResponsiveContainer width={width} height={height}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={(entry) => `${entry[nameKey]}: ${entry[dataKey]}`}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          paddingAngle={2}
          dataKey={dataKey}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem'
          }}
        />
        <Legend />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}
