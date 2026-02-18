import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable in .env.local')
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cached = (global as any).mongoose ?? { conn: null, promise: null }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(global as any).mongoose = cached

export default async function connectDB() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI!, { bufferCommands: false })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}
