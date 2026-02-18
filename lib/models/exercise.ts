import mongoose, { Document, Schema } from 'mongoose'

export type TimeOfDay = 'morning' | 'afternoon' | 'evening'

export interface IExercise extends Document {
  userId: mongoose.Types.ObjectId
  km: number
  timeOfDay: TimeOfDay
  location?: string
  durationMin?: number
  date: Date
  createdAt: Date
}

const ExerciseSchema = new Schema<IExercise>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  km: {
    type: Number,
    required: true,
    min: 0,
  },
  timeOfDay: {
    type: String,
    enum: ['morning', 'afternoon', 'evening'] satisfies TimeOfDay[],
    required: true,
  },
  location: {
    type: String,
    trim: true,
  },
  durationMin: {
    type: Number,
    min: 1,
  },
  date: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export const Exercise =
  (mongoose.models.Exercise as mongoose.Model<IExercise>) ||
  mongoose.model<IExercise>('Exercise', ExerciseSchema)
