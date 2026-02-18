'use server'

import { revalidatePath } from 'next/cache'
import connectDB from '@/lib/mongoose'
import { Exercise, type TimeOfDay } from '@/lib/models/exercise'
import { getSession } from '@/lib/auth'
import mongoose from 'mongoose'

type ActionResult = { error?: string; success?: boolean }

export async function addExerciseAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { error: 'No autenticado' }

  const km = parseFloat(formData.get('km') as string)
  const timeOfDay = formData.get('timeOfDay') as TimeOfDay
  const location = (formData.get('location') as string)?.trim()
  const date = formData.get('date') as string
  const rawDuration = formData.get('durationMin') as string
  const durationMin = rawDuration ? parseInt(rawDuration, 10) : undefined

  if (isNaN(km) || km <= 0) return { error: 'Los km deben ser mayores a 0' }
  if (!['morning', 'afternoon', 'evening'].includes(timeOfDay)) {
    return { error: 'Momento del día inválido' }
  }
  if (!date) return { error: 'La fecha es requerida' }
  if (durationMin !== undefined && (isNaN(durationMin) || durationMin < 1)) {
    return { error: 'La duración debe ser al menos 1 minuto' }
  }

  try {
    await connectDB()
    await Exercise.create({
      userId: new mongoose.Types.ObjectId(session.userId),
      km,
      timeOfDay,
      location: location || undefined,
      durationMin,
      date: new Date(date),
    })
  } catch {
    return { error: 'Error al guardar el ejercicio' }
  }

  revalidatePath('/')
  return { success: true }
}

export async function deleteExerciseAction(id: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { error: 'No autenticado' }

  try {
    await connectDB()
    await Exercise.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(session.userId),
    })
  } catch {
    return { error: 'Error al eliminar el ejercicio' }
  }

  revalidatePath('/')
  return { success: true }
}
