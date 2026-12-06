import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  authCallbackUrl,
  clearPasswordRecoverySession,
  hasPasswordRecoveryMarker,
  isPasswordRecoverySession,
  markPasswordRecoverySession,
  passwordConfirmationError,
  safeAuthErrorMessage,
  shouldAdoptRestoredAuthSession,
  updateRecoveryMarkerForAuthEvent,
} from './auth'

describe('auth callback URLs', () => {
  it('uses the supplied origin for email confirmation', () => {
    expect(authCallbackUrl('https://mindscroll.example')).toBe('https://mindscroll.example/auth/callback')
  })

  it('routes password recovery through the callback and reset page', () => {
    const url = new URL(authCallbackUrl('https://mindscroll.example', 'reset'))
    expect(url.pathname).toBe('/auth/callback')
    expect(url.searchParams.get('next')).toBe('/reset')
  })

  it('does not retain an origin path or accept arbitrary destinations', () => {
    expect(authCallbackUrl('https://mindscroll.example/preview')).toBe('https://mindscroll.example/auth/callback')
    expect(authCallbackUrl('https://mindscroll.example', undefined)).not.toContain('next=')
  })
})

describe('authentication form feedback', () => {
  it('requires a valid matching password confirmation', () => {
    expect(passwordConfirmationError('short', 'short')).toBe('Use at least 8 characters.')
    expect(passwordConfirmationError('password-1', 'password-2')).toBe('The passwords do not match.')
    expect(passwordConfirmationError('password-1', 'password-1')).toBeNull()
  })

  it('uses safe, actionable messages for invalid login and recovery rate limits', () => {
    expect(safeAuthErrorMessage({ code: 'invalid_credentials' }, 'fallback'))
      .toBe('Email or password is incorrect.')
    expect(safeAuthErrorMessage({ code: 'over_email_send_rate_limit' }, 'fallback'))
      .toMatch(/Wait before requesting another reset link/)
    expect(safeAuthErrorMessage(new Error('network unavailable'), 'fallback'))
      .toBe('network unavailable')
  })
})

describe('password recovery session marker', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('stores the matching user id and clears it after use or logout', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    })

    expect(markPasswordRecoverySession('user-123')).toBe(true)
    expect(hasPasswordRecoveryMarker()).toBe(true)
    expect(isPasswordRecoverySession('user-123')).toBe(true)
    expect(isPasswordRecoverySession('other-user')).toBe(false)

    clearPasswordRecoverySession()
    expect(hasPasswordRecoveryMarker()).toBe(false)
  })

  it('retains a verified marker across session restoration and clears it on ordinary sign-in or logout', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    })

    updateRecoveryMarkerForAuthEvent('PASSWORD_RECOVERY', 'user-123')
    updateRecoveryMarkerForAuthEvent('INITIAL_SESSION', 'user-123')
    expect(isPasswordRecoverySession('user-123')).toBe(true)

    updateRecoveryMarkerForAuthEvent('SIGNED_IN', 'user-123')
    expect(hasPasswordRecoveryMarker()).toBe(false)
    updateRecoveryMarkerForAuthEvent('PASSWORD_RECOVERY', 'user-123')
    updateRecoveryMarkerForAuthEvent('SIGNED_OUT', null)
    expect(hasPasswordRecoveryMarker()).toBe(false)
  })
})

describe('session restoration race protection', () => {
  it('does not replace a newer auth event with a stale initial session read', () => {
    expect(shouldAdoptRestoredAuthSession(0)).toBe(true)
    expect(shouldAdoptRestoredAuthSession(1)).toBe(false)
  })
})
