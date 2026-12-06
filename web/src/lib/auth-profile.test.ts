import { describe, expect, it } from 'vitest'
import { publicAuthProfile } from './auth-profile'

describe('public authenticated profile', () => {
  it('uses only display name and HTTPS picture metadata', () => {
    expect(publicAuthProfile('google@example.com', {
      full_name: 'Google User',
      picture: 'https://lh3.googleusercontent.com/avatar',
      access_token: 'must-not-be-used',
    })).toEqual({ name: 'Google User', avatarUrl: 'https://lh3.googleusercontent.com/avatar' })
  })

  it('falls back to the email name and rejects non-HTTPS profile images', () => {
    expect(publicAuthProfile('person@example.com', { name: ' ', avatar_url: 'http://example.com/avatar' }))
      .toEqual({ name: 'person', avatarUrl: null })
    expect(publicAuthProfile('', null)).toEqual({ name: 'Mind Scroll user', avatarUrl: null })
  })
})