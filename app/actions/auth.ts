'use server'

import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import connectDB from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import { createToken, setAuthCookie, clearAuthCookie } from '@/lib/auth'

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error: string }> {
  const email = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  try {
    await connectDB()
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) return { error: 'Invalid credentials' }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) return { error: 'Invalid credentials' }

    const token = await createToken({
      userId: user._id.toString(),
      email: user.email,
    })
    await setAuthCookie(token)
  } catch {
    return { error: 'Server error. Please try again.' }
  }

  redirect('/')
}

export async function registerAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error: string }> {
  const email = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' }
  }

  try {
    await connectDB()
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return { error: 'Email already registered' }

    const hashed = await bcrypt.hash(password, 12)
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashed,
    })

    const token = await createToken({
      userId: user._id.toString(),
      email: user.email,
    })
    await setAuthCookie(token)
  } catch {
    return { error: 'Server error. Please try again.' }
  }

  redirect('/')
}

export async function logoutAction() {
  await clearAuthCookie()
  redirect('/login')
}
