'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ExerciseForm } from '@/components/exercise-form'

export function ExerciseSheet() {
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState(0)

  // Reset form when sheet closes
  useEffect(() => {
    if (!open) setKey((k) => k + 1)
  }, [open])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo registro
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Registrar ejercicio</SheetTitle>
        </SheetHeader>
        <ExerciseForm key={key} onSuccess={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
