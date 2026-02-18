import connectDB from './mongoose'
import { Exercise } from './models/exercise'
import mongoose from 'mongoose'

export interface WeeklyData {
  day: string
  km: number
}

export interface MonthlyData {
  month: string
  km: number
}

export interface DailyAverageData {
  average: number
  totalDays: number
  totalKm: number
}

export interface ExerciseEntry {
  id: string
  km: number
  timeOfDay: 'morning' | 'afternoon' | 'evening'
  location?: string
  durationMin?: number
  date: string
  createdAt: string
}

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export async function getWeeklyProgress(userId: string): Promise<WeeklyData[]> {
  await connectDB()

  const now = new Date()
  const day = now.getDay()
  // Shift to Monday as first day (isoWeek)
  const diff = day === 0 ? -6 : 1 - day
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() + diff)
  startOfWeek.setHours(0, 0, 0, 0)
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  const results = await Exercise.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfWeek, $lte: endOfWeek },
      },
    },
    {
      $group: {
        _id: { $isoDayOfWeek: '$date' }, // 1=Mon, 7=Sun
        km: { $sum: '$km' },
      },
    },
  ])

  return DAYS.map((dayLabel, index) => ({
    day: dayLabel,
    km: results.find((r) => r._id === index + 1)?.km ?? 0,
  }))
}

export async function getAnnualProgress(userId: string): Promise<MonthlyData[]> {
  await connectDB()

  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999)

  const results = await Exercise.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfYear, $lte: endOfYear },
      },
    },
    {
      $group: {
        _id: { $month: '$date' }, // 1=Jan, 12=Dec
        km: { $sum: '$km' },
      },
    },
  ])

  return MONTHS.map((month, index) => ({
    month,
    km: results.find((r) => r._id === index + 1)?.km ?? 0,
  }))
}

export async function getDailyAverage(userId: string): Promise<DailyAverageData> {
  await connectDB()

  const results = await Exercise.aggregate([
    {
      $match: { userId: new mongoose.Types.ObjectId(userId) },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          day: { $dayOfMonth: '$date' },
        },
        dailyKm: { $sum: '$km' },
      },
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: 1 },
        totalKm: { $sum: '$dailyKm' },
      },
    },
  ])

  if (results.length === 0) {
    return { average: 0, totalDays: 0, totalKm: 0 }
  }

  const { totalDays, totalKm } = results[0]
  return {
    average: totalKm / totalDays,
    totalDays,
    totalKm,
  }
}

export async function getExercises(userId: string): Promise<ExerciseEntry[]> {
  await connectDB()

  const exercises = await Exercise.find({ userId: new mongoose.Types.ObjectId(userId) })
    .sort({ date: -1, createdAt: -1 })
    .limit(100)
    .lean()

  return exercises.map((e) => ({
    id: e._id.toString(),
    km: e.km,
    timeOfDay: e.timeOfDay,
    location: e.location,
    durationMin: e.durationMin,
    date: e.date.toISOString(),
    createdAt: e.createdAt.toISOString(),
  }))
}
