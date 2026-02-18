import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'fallback-dev-secret-change-in-production'
)

const COOKIE_NAME = 'et-session'
const PUBLIC_PATHS = ['/login', '/register']

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get(COOKIE_NAME)?.value
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))

  if (!token) {
    if (!isPublic) return NextResponse.redirect(new URL('/login', req.url))
    return NextResponse.next()
  }

  try {
    await jwtVerify(token, secret)
    if (isPublic) return NextResponse.redirect(new URL('/', req.url))
    return NextResponse.next()
  } catch {
    if (!isPublic) return NextResponse.redirect(new URL('/login', req.url))
    return NextResponse.next()
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
