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

  if (isNaN(km) || km <= 0) return { error: 'Distance must be greater than 0 km' }
  if (!['morning', 'afternoon', 'evening'].includes(timeOfDay)) {
    return { error: 'Invalid time of day' }
  }
  if (!date) return { error: 'Date is required' }
  if (durationMin !== undefined && (isNaN(durationMin) || durationMin < 1)) {
    return { error: 'Duration must be at least 1 minute' }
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
    return { error: 'Error saving exercise' }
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
    return { error: 'Error deleting exercise' }
  }

  revalidatePath('/')
  return { success: true }
}
