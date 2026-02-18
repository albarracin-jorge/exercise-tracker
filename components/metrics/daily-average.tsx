import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface DailyAverageData {
  average: number
  totalDays: number
  totalKm: number
}

export function DailyAverage({ data }: { data: DailyAverageData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Media Diaria</CardTitle>
        <CardDescription>Promedio de km por día registrado</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 pt-2">
        <div>
          <span className="text-5xl font-bold text-primary">
            {data.average.toFixed(1)}
          </span>
          <span className="text-xl text-muted-foreground ml-2">km / día</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <span className="text-2xl font-semibold">{data.totalDays}</span>
            <span className="text-sm text-muted-foreground">días registrados</span>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-semibold">{data.totalKm.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">km totales</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
