'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

interface MonthlyData {
  month: string
  km: number
}

const chartConfig = {
  km: {
    label: 'Km',
    color: 'oklch(75% 0.183 55.934)',
  },
} satisfies ChartConfig

export function AnnualProgress({ data }: { data: MonthlyData[] }) {
  const totalKm = data.reduce((sum, d) => sum + d.km, 0)
  const year = new Date().getFullYear()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Annual Progress {year}</CardTitle>
        <CardDescription>
          {totalKm > 0
            ? `${totalKm.toFixed(1)} km accumulated this year`
            : 'No records this year'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -16 }}>
            <CartesianGrid vertical={false} stroke="oklch(100% 0 0 / 0.08)" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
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
