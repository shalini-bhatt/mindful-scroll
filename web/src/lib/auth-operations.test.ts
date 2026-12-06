import { describe, expect, it, vi } from 'vitest'
import {
  sendPasswordRecovery,
  signInWithGoogle,
  signInWithSupabase,
  updateSupabasePassword,
} from './auth-operations'

describe('Supabase password authentication operations', () => {
  it('uses the supplied email and password and returns a safe invalid-credentials message', async () => {
    const signInWithPassword = vi.fn(async () => ({ error: { code: 'invalid_credentials' } }))

    await expect(signInWithSupabase({ signInWithPassword }, 'person@example.com', 'password'))
      .resolves.toBe('Email or password is incorrect.')
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'person@example.com',
      password: 'password',
    })
  })

  it('sends recovery to the current origin callback with the reset destination', async () => {
    const resetPasswordForEmail = vi.fn(async () => ({ error: null }))

    await expect(sendPasswordRecovery(
      { resetPasswordForEmail },
      'person@example.com',
      'https://app.example',
    )).resolves.toContain('reset message is on its way')
    expect(resetPasswordForEmail).toHaveBeenCalledWith('person@example.com', {
      redirectTo: 'https://app.example/auth/callback?next=%2Freset',
    })
  })

  it('reports password update success only when Supabase confirms it', async () => {
    const updateUser = vi.fn(async () => ({ error: null }))
    await expect(updateSupabasePassword({ updateUser }, 'new-password')).resolves.toBeNull()
    expect(updateUser).toHaveBeenCalledWith({ password: 'new-password' })

    const failedUpdate = vi.fn(async () => ({ error: new Error('update rejected') }))
    await expect(updateSupabasePassword({ updateUser: failedUpdate }, 'new-password'))
      .resolves.toBe('update rejected')
  })
})

describe('Supabase Google authentication', () => {
  it('starts Google OAuth at the current origin auth callback', async () => {
    const signInWithOAuth = vi.fn(async () => ({ error: null }))

    await expect(signInWithGoogle({ signInWithOAuth }, 'https://mindscroll.example'))
      .resolves.toBeNull()
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://mindscroll.example/auth/callback' },
    })
  })

  it('returns understandable failures without changing the existing password flow', async () => {
    const signInWithOAuth = vi.fn(async () => ({ error: { message: 'Provider is disabled' } }))
    await expect(signInWithGoogle({ signInWithOAuth }, 'https://mindscroll.example'))
      .resolves.toBe('Provider is disabled')

    const rejected = vi.fn(async () => { throw new Error('network unavailable') })
    await expect(signInWithGoogle({ signInWithOAuth: rejected }, 'https://mindscroll.example'))
      .resolves.toBe('network unavailable')
  })
})
