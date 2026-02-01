'use client'

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import type { ChartDataPoint } from '@/types'

interface LineChartProps {
  data: ChartDataPoint[]
  xKey: string
  yKey: string
  yKey2?: string
  width?: number | string
  height?: number
  color?: string
  color2?: string
}

export function LineChart({
  data,
  xKey,
  yKey,
  yKey2,
  width = '100%',
  height = 400,
  color = '#3b82f6',
  color2 = '#8b5cf6'
}: LineChartProps) {
  return (
    <ResponsiveContainer width={width} height={height}>
      <RechartsLineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
        <XAxis
          dataKey={xKey}
          className="text-xs"
          tick={{ fill: 'currentColor' }}
          stroke="currentColor"
        />
        <YAxis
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
        {yKey2 && <Legend />}
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
        {yKey2 && (
          <Line
            type="monotone"
            dataKey={yKey2}
            stroke={color2}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        )}
      </RechartsLineChart>
    </ResponsiveContainer>
  )
}
