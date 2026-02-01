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
import { CHART_COLORS, CHART_THEME } from './config'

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
  color = CHART_COLORS[0],
  color2 = CHART_COLORS[1]
}: LineChartProps) {
  return (
    <ResponsiveContainer width={width} height={height}>
      <RechartsLineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={CHART_THEME.grid.stroke}
          strokeWidth={CHART_THEME.grid.strokeWidth}
        />
        <XAxis
          dataKey={xKey}
          stroke={CHART_THEME.axis.stroke}
          tick={{ fill: CHART_THEME.axis.fill, fontSize: CHART_THEME.axis.fontSize }}
          axisLine={{ strokeWidth: 0.5 }}
        />
        <YAxis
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
