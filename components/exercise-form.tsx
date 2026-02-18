'use client'

import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { addExerciseAction } from '@/app/actions/exercises'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const schema = z.object({
  date: z.string().min(1, 'La fecha es requerida'),
  km: z.coerce
    .number({ error: 'Introduce un número válido' })
    .min(0.1, 'Mínimo 0.1 km'),
  timeOfDay: z.enum(['morning', 'afternoon', 'evening'], {
    error: 'Selecciona un momento del día',
  }),
  durationMin: z.coerce
    .number({ error: 'Introduce un número válido' })
    .int('Solo números enteros')
    .min(1, 'Mínimo 1 minuto')
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' || v === undefined ? undefined : Number(v))),
  location: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface ExerciseFormProps {
  onSuccess?: () => void
}

const today = new Date().toISOString().split('T')[0]

export function ExerciseForm({ onSuccess }: ExerciseFormProps) {
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    // zodResolver with z.coerce produces Resolver<unknown, ...> – cast is safe
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: {
      date: today,
      km: undefined,
      timeOfDay: undefined,
      durationMin: undefined,
      location: '',
    },
  })

  const isPending = form.formState.isSubmitting

  async function onSubmit(values: FormValues) {
    setServerError(null)
    const formData = new FormData()
    formData.set('km', values.km.toString())
    formData.set('timeOfDay', values.timeOfDay)
    formData.set('location', values.location ?? '')
    formData.set('date', values.date)
    if (values.durationMin !== undefined) {
      formData.set('durationMin', values.durationMin.toString())
    }

    const result = await addExerciseAction(null, formData)

    if (result?.error) {
      setServerError(result.error)
    } else if (result?.success) {
      form.reset({ date: today, km: undefined, timeOfDay: undefined, durationMin: undefined, location: '' })
      onSuccess?.()
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5 px-4 pb-4">
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="km"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kilómetros</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="5.0"
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="timeOfDay"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Momento del día</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona…" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="morning">Mañana</SelectItem>
                  <SelectItem value="afternoon">Tarde</SelectItem>
                  <SelectItem value="evening">Noche</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="durationMin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Duración{' '}
                <span className="text-muted-foreground font-normal">(min, opcional)</span>
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="45"
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Lugar{' '}
                <span className="text-muted-foreground font-normal">(opcional)</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="Parque, Gym, Calle…" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {serverError && (
          <p className="text-sm text-destructive">{serverError}</p>
        )}

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? 'Guardando…' : 'Guardar registro'}
        </Button>
      </form>
    </Form>
  )
}
