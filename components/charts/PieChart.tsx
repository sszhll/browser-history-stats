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
import { CHART_COLORS, CHART_THEME } from './config'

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

export function PieChart({
  data,
  nameKey,
  dataKey,
  width = '100%',
  height = 400,
  colors = CHART_COLORS,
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
            backgroundColor: CHART_THEME.tooltip.backgroundColor,
            border: CHART_THEME.tooltip.border,
            borderRadius: CHART_THEME.tooltip.borderRadius,
          }}
        />
        <Legend />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}
