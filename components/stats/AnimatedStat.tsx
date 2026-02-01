"use client"

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Sparkline } from './Sparkline'

interface AnimatedStatProps {
  label: string
  value: number
  suffix?: string
  trend?: number[]  // 迷你趋势数据
  changePercent?: number
  className?: string
}

export function AnimatedStat({
  label,
  value,
  suffix = '',
  trend,
  changePercent,
  className
}: AnimatedStatProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // 数字递增动画
  useEffect(() => {
    if (!isVisible) return

    const duration = 1000 // 1s
    const steps = 60
    const increment = value / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        setDisplayValue(Math.floor(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [value, isVisible])

  // Intersection Observer - 进入视口时触发动画
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <Card
      ref={cardRef}
      className={`
        group relative overflow-hidden
        transition-all duration-300
        hover:border-primary
        hover:shadow-glow
        ${className}
      `}
    >
      <CardHeader className="pb-2">
        <CardDescription className="text-xs uppercase tracking-wider">
          {label}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-5xl font-bold tabular-nums">
            {displayValue.toLocaleString()}
          </span>
          {suffix && (
            <span className="text-lg text-[rgb(var(--text-tertiary))]">
              {suffix}
            </span>
          )}
        </div>

        {/* 变化百分比 */}
        {changePercent !== undefined && (
          <div className="flex items-center gap-1 text-sm">
            <span className={changePercent >= 0 ? "text-data-1" : "text-destructive"}>
              {changePercent >= 0 ? "▲" : "▼"} {Math.abs(changePercent)}%
            </span>
            <span className="text-[rgb(var(--text-tertiary))]">vs last period</span>
          </div>
        )}

        {/* 迷你趋势图 */}
        {trend && trend.length > 0 && (
          <Sparkline data={trend} />
        )}
      </CardContent>
    </Card>
  )
}
