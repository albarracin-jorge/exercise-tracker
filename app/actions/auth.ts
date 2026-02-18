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
    return { error: 'Email y contraseña son requeridos' }
  }

  try {
    await connectDB()
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) return { error: 'Credenciales incorrectas' }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) return { error: 'Credenciales incorrectas' }

    const token = await createToken({
      userId: user._id.toString(),
      email: user.email,
    })
    await setAuthCookie(token)
  } catch {
    return { error: 'Error del servidor. Inténtalo de nuevo.' }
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
    return { error: 'Email y contraseña son requeridos' }
  }

  if (password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres' }
  }

  try {
    await connectDB()
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return { error: 'Este email ya está registrado' }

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
    return { error: 'Error del servidor. Inténtalo de nuevo.' }
  }

  redirect('/')
}

export async function logoutAction() {
  await clearAuthCookie()
  redirect('/login')
}
