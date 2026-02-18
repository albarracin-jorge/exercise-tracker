import { getSession } from '@/lib/auth'
import {
  getWeeklyProgress,
  getAnnualProgress,
  getDailyAverage,
  getExercises,
} from '@/lib/queries'
import { WeeklyProgress } from '@/components/metrics/weekly-progress'
import { AnnualProgress } from '@/components/metrics/annual-progress'
import { DailyAverage } from '@/components/metrics/daily-average'
import { ExerciseLog } from '@/components/exercise-log'
import { ExerciseSheet } from '@/components/exercise-sheet'
import { LogoutButton } from '@/components/logout-button'

export default async function Home() {
  const session = await getSession()
  if (!session) return null

  const [weekly, annual, average, exercises] = await Promise.all([
    getWeeklyProgress(session.userId),
    getAnnualProgress(session.userId),
    getDailyAverage(session.userId),
    getExercises(session.userId),
  ])

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight text-primary">⚡ KmTracker</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:block">{session.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Metrics */}
        <section>
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
            Métricas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <WeeklyProgress data={weekly} />
            <AnnualProgress data={annual} />
            <DailyAverage data={average} />
          </div>
        </section>

        {/* Exercise log */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Registros
            </h2>
            <ExerciseSheet />
          </div>
          <div className="rounded-xl border border-border/40 bg-card overflow-hidden">
            <ExerciseLog exercises={exercises} />
          </div>
        </section>
      </main>
    </div>
  )
}
