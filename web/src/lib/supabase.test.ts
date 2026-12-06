import { describe, expect, it } from 'vitest'
import { SUPABASE_AUTH_OPTIONS } from './supabase'

describe('Supabase browser session configuration', () => {
  it('persists and refreshes PKCE sessions while leaving callback exchange to the app', () => {
    expect(SUPABASE_AUTH_OPTIONS).toEqual({
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    })
  })
})