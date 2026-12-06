import { describe, expect, it, vi } from 'vitest'
import { authCallbackErrorMessage, resolveAuthCallback, type AuthCallbackClient } from './auth-callback'

const session = { user: { id: 'user-123' } }

function makeAuth(overrides: Partial<AuthCallbackClient> = {}): AuthCallbackClient {
  return {
    verifyOtp: async () => ({ session, error: null }),
    exchangeCodeForSession: async () => ({ session, redirectType: null, error: null }),
    setSession: async () => ({ session, error: null }),
    getUser: async () => ({ user: session.user, error: null }),
    ...overrides,
  }
}

describe('Supabase authentication callbacks', () => {
  it('provides safe, actionable messages for OAuth cancellation and provider errors', () => {
    expect(authCallbackErrorMessage(new URL('https://app.example/auth/callback?error=access_denied')))
      .toMatch(/cancelled/)
    expect(authCallbackErrorMessage(new URL('https://app.example/auth/callback?error_code=server_error')))
      .toMatch(/could not complete sign-in/)
    expect(authCallbackErrorMessage(new URL('https://app.example/auth/callback?code=pkce-code'))).toBeNull()
  })

  it('exchanges PKCE credentials and recognizes recovery from Supabase verifier metadata', async () => {
    const exchangeCodeForSession = vi.fn(async (_code: string, _flowId?: string) => ({
      session,
      redirectType: 'recovery',
      error: null,
    }))
    const auth = makeAuth({ exchangeCodeForSession })

    await expect(resolveAuthCallback(auth, new URL('https://app.example/auth/callback?code=verified&next=%2Freset&sb_flow_id=flow-1')))
      .resolves.toEqual({ kind: 'authenticated', userId: 'user-123', recovery: true })
    expect(exchangeCodeForSession).toHaveBeenCalledWith('verified', 'flow-1')
  })

  it('exchanges a PKCE code when URL detection did not establish a session', async () => {
    const exchangeCodeForSession = vi.fn(async () => ({ session, redirectType: null, error: null }))
    const auth = makeAuth({ exchangeCodeForSession })

    await expect(resolveAuthCallback(auth, new URL('https://app.example/auth/callback?code=pkce-code')))
      .resolves.toEqual({ kind: 'authenticated', userId: 'user-123', recovery: false })
    expect(exchangeCodeForSession).toHaveBeenCalledWith('pkce-code')
  })

  it('does not treat the reset destination or an existing session as recovery proof', async () => {
    const exchangeCodeForSession = vi.fn(async () => ({ session, redirectType: null, error: null }))
    const auth = makeAuth({ exchangeCodeForSession })

    await expect(resolveAuthCallback(
      auth,
      new URL('https://app.example/auth/callback?code=ordinary-sign-in&next=%2Freset'),
    )).rejects.toThrow('recovery link')
    expect(exchangeCodeForSession).toHaveBeenCalledWith('ordinary-sign-in')
  })

  it('verifies token-hash confirmation links and identifies recovery type', async () => {
    const verifyOtp = vi.fn(async () => ({ session, error: null }))
    const auth = makeAuth({ verifyOtp })

    await expect(resolveAuthCallback(
      auth,
      new URL('https://app.example/auth/callback?token_hash=one-time&next=%2Freset&type=recovery'),
    )).resolves.toEqual({ kind: 'authenticated', userId: 'user-123', recovery: true })
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: 'one-time', type: 'recovery' })
  })

  it('restores a token-based session from the URL fragment', async () => {
    const setSession = vi.fn(async () => ({ session, error: null }))
    const auth = makeAuth({ setSession })

    await expect(resolveAuthCallback(
      auth,
      new URL('https://app.example/auth/callback#access_token=access&refresh_token=refresh&type=recovery'),
    )).resolves.toEqual({ kind: 'authenticated', userId: 'user-123', recovery: true })
    expect(setSession).toHaveBeenCalledWith({ access_token: 'access', refresh_token: 'refresh' })
  })

  it('allows a verified signup to continue to login when confirmation creates no session', async () => {
    const auth = makeAuth({
      verifyOtp: async () => ({ session: null, error: null }),
    })

    await expect(resolveAuthCallback(
      auth,
      new URL('https://app.example/auth/callback?token_hash=verified&type=signup'),
    )).resolves.toEqual({ kind: 'confirmed' })
  })

  it('rejects expired links and ordinary signed-in sessions as recovery proof', async () => {
    const expiredAuth = makeAuth({
      exchangeCodeForSession: async () => ({ session: null, redirectType: null, error: new Error('expired') }),
    })
    await expect(resolveAuthCallback(
      expiredAuth,
      new URL('https://app.example/auth/callback?code=expired&next=%2Freset'),
    )).rejects.toThrow('expired')

    await expect(resolveAuthCallback(
      makeAuth(),
      new URL('https://app.example/auth/callback?next=%2Freset'),
    )).rejects.toThrow('missing its authentication credentials')
  })

  it('rejects callback credentials that conflict with an explicit recovery type', async () => {
    const auth = makeAuth({
      exchangeCodeForSession: async () => ({ session, redirectType: null, error: null }),
    })

    await expect(resolveAuthCallback(
      auth,
      new URL('https://app.example/auth/callback?code=ordinary-sign-in&type=recovery'),
    )).rejects.toThrow('recovery link')
  })
})
