'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

interface WeeklyData {
  day: string
  km: number
}

const chartConfig = {
  km: {
    label: 'Km',
    color: 'oklch(75% 0.183 55.934)',
  },
} satisfies ChartConfig

export function WeeklyProgress({ data }: { data: WeeklyData[] }) {
  const totalKm = data.reduce((sum, d) => sum + d.km, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progreso Semanal</CardTitle>
        <CardDescription>
          {totalKm > 0
            ? `${totalKm.toFixed(1)} km esta semana`
            : 'Sin registros esta semana'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -16 }}>
            <CartesianGrid vertical={false} stroke="oklch(100% 0 0 / 0.08)" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => (v === 0 ? '' : `${v}`)}
            />
            <ChartTooltip
              cursor={{ fill: 'oklch(100% 0 0 / 0.05)' }}
              content={
                <ChartTooltipContent
                  formatter={(value) => [`${value} km`, 'Kilómetros']}
                />
              }
            />
            <Bar dataKey="km" fill="var(--color-km)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
