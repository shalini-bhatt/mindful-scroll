export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

const recoverySessionKey = 'mind-scroll:password-recovery-user'
const initialPageUrl = typeof window === 'undefined' ? null : new URL(window.location.href)

export function authCallbackUrl(origin: string, next?: 'reset'): string {
  const url = new URL('/auth/callback', origin)
  if (next === 'reset') url.searchParams.set('next', '/reset')
  return url.toString()
}

export function initialAuthCallbackUrl(): URL | null {
  if (typeof window === 'undefined') return null
  const currentUrl = new URL(window.location.href)
  if (currentUrl.pathname !== '/auth/callback') return null
  if (initialPageUrl?.pathname === currentUrl.pathname) return new URL(initialPageUrl.href)
  return currentUrl
}

export function markPasswordRecoverySession(userId: string): boolean {
  try {
    window.sessionStorage.setItem(recoverySessionKey, userId)
    return true
  } catch {
    return false
  }
}

export function isPasswordRecoverySession(userId: string): boolean {
  try {
    return window.sessionStorage.getItem(recoverySessionKey) === userId
  } catch {
    return false
  }
}

export function hasPasswordRecoveryMarker(): boolean {
  try {
    return window.sessionStorage.getItem(recoverySessionKey) !== null
  } catch {
    return false
  }
}

export function clearPasswordRecoverySession(): void {
  try {
    window.sessionStorage.removeItem(recoverySessionKey)
  } catch {
    // The marker is only a same-tab UX guard; Supabase still validates password updates.
  }
}

export function updateRecoveryMarkerForAuthEvent(event: string, userId: string | null): void {
  if (event === 'PASSWORD_RECOVERY' && userId) {
    markPasswordRecoverySession(userId)
  } else if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || !userId) {
    clearPasswordRecoverySession()
  }
}

export function shouldAdoptRestoredAuthSession(authEventVersion: number): boolean {
  return authEventVersion === 0
}

export function passwordConfirmationError(password: string, confirmation: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (password !== confirmation) return 'The passwords do not match.'
  return null
}

export function safeAuthErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null) return fallback
  if ('code' in error && error.code === 'invalid_credentials') return 'Email or password is incorrect.'
  if ('code' in error && error.code === 'email_not_confirmed') return 'Confirm your email before signing in.'
  if ('code' in error && error.code === 'over_email_send_rate_limit') {
    return 'Too many recovery emails were requested. Wait before requesting another reset link.'
  }
  return 'message' in error && typeof error.message === 'string' ? error.message : fallback
}

export function emailLooksValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))
}

export async function hashPassword(email: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`mindscroll-local-v1:${normalizeEmail(email)}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function hashCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`mindscroll-device:${code}`))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}
