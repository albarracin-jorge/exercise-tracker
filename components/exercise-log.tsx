'use client'

import { useTransition, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteExerciseAction } from '@/app/actions/exercises'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const TIME_LABELS = {
  morning: 'Mañana',
  afternoon: 'Tarde',
  evening: 'Noche',
} as const

const TIME_COLORS = {
  morning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  afternoon: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  evening: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
} as const

interface ExerciseEntry {
  id: string
  km: number
  timeOfDay: 'morning' | 'afternoon' | 'evening'
  location?: string
  durationMin?: number
  date: string
}

export function ExerciseLog({ exercises: initial }: { exercises: ExerciseEntry[] }) {
  const [exercises, setExercises] = useState(initial)
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function handleDelete(id: string) {
    setDeletingId(id)
    startTransition(async () => {
      await deleteExerciseAction(id)
      setExercises((prev) => prev.filter((e) => e.id !== id))
      setDeletingId(null)
    })
  }

  if (exercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-2">
        <p className="text-muted-foreground">Aún no hay registros.</p>
        <p className="text-sm text-muted-foreground">
          Pulsa &quot;Nuevo registro&quot; para añadir tu primer ejercicio.
        </p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/40">
          <TableHead>Fecha</TableHead>
          <TableHead>Km</TableHead>
          <TableHead>Duración</TableHead>
          <TableHead>Momento</TableHead>
          <TableHead>Lugar</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {exercises.map((ex) => (
          <TableRow key={ex.id} className="border-border/40">
            <TableCell className="text-muted-foreground">
              {new Date(ex.date).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </TableCell>
            <TableCell className="font-semibold text-primary">
              {ex.km} km
            </TableCell>
            <TableCell className="text-muted-foreground">
              {ex.durationMin !== undefined ? `${ex.durationMin} min` : '—'}
            </TableCell>
            <TableCell>
              <Badge
                variant="outline"
                className={TIME_COLORS[ex.timeOfDay]}
              >
                {TIME_LABELS[ex.timeOfDay]}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {ex.location ?? '—'}
            </TableCell>
            <TableCell>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:text-destructive"
                onClick={() => handleDelete(ex.id)}
                disabled={isPending && deletingId === ex.id}
                aria-label="Eliminar registro"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
