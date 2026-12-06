import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_EXTENSION_BETA_ZIP_URL, hasPendingPairing, hasVerifiedActiveExtensionDevice, normalizeDownloadUrl, normalizeHttpsUrl, resolveExtensionInstallConfig } from './extension-onboarding'
import { publicSharePayload, sharePublicSite } from './sharing'

describe('extension onboarding configuration', () => {
  it('accepts only configured HTTPS installation links', () => {
    expect(normalizeHttpsUrl('https://chromewebstore.google.com/detail/example')).toBe('https://chromewebstore.google.com/detail/example')
    expect(normalizeHttpsUrl('http://example.com/package.zip')).toBeNull()
    expect(normalizeHttpsUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeDownloadUrl('/downloads/mind-scroll-extension-beta.zip')).toBe('/downloads/mind-scroll-extension-beta.zip')
    expect(normalizeDownloadUrl('//example.com/file.zip')).toBeNull()
    expect(resolveExtensionInstallConfig({})).toEqual({ chromeWebStoreUrl: null, betaZipUrl: DEFAULT_EXTENSION_BETA_ZIP_URL })
  })

  it('reports paired only when an active device is present', () => {
    expect(hasVerifiedActiveExtensionDevice([], 'ready', true)).toBe(false)
    expect(hasVerifiedActiveExtensionDevice([{ revokedAt: '2026-01-01T00:00:00.000Z' }], 'ready', true)).toBe(false)
    expect(hasVerifiedActiveExtensionDevice([{ revokedAt: null }], 'ready', true)).toBe(true)
    expect(hasVerifiedActiveExtensionDevice([{ revokedAt: null }], 'ready', false)).toBe(false)
    expect(hasVerifiedActiveExtensionDevice([{ revokedAt: null }], 'loading', true)).toBe(false)
    expect(hasVerifiedActiveExtensionDevice([{ revokedAt: null }], 'error', true)).toBe(false)
  })

  it('only reports an unexpired pairing challenge for its owning account', () => {
    const now = Date.parse('2026-12-06T12:00:00.000Z')
    const pending = { userId: 'account-a', expiresAt: '2026-12-06T12:05:00.000Z' }
    expect(hasPendingPairing(pending, 'account-a', now)).toBe(true)
    expect(hasPendingPairing(pending, 'account-b', now)).toBe(false)
    expect(hasPendingPairing(pending, 'account-a', now + 5 * 60_000)).toBe(false)
    expect(hasPendingPairing(null, 'account-a', now)).toBe(false)
  })
})

describe('public sharing', () => {
  it('shares only the public site root and static description', () => {
    expect(publicSharePayload('https://mindscroll.example/private/path?token=hidden')).toEqual({
      title: 'Mind Scroll',
      text: 'A calmer view of your recorded YouTube viewing patterns.',
      url: 'https://mindscroll.example/',
    })
  })

  it('uses the copy fallback when native sharing is unavailable', async () => {
    const copy = vi.fn(async () => undefined)
    const result = await sharePublicSite(publicSharePayload('https://mindscroll.example'), undefined, copy)
    expect(result).toBe('copied')
    expect(copy).toHaveBeenCalledWith('https://mindscroll.example/')
  })

  it('uses native sharing when available and treats user cancellation as cancellation', async () => {
    const payload = publicSharePayload('https://mindscroll.example')
    const share = vi.fn(async () => undefined)
    const copy = vi.fn(async () => undefined)
    await expect(sharePublicSite(payload, share, copy)).resolves.toBe('shared')
    expect(share).toHaveBeenCalledWith(payload)
    expect(copy).not.toHaveBeenCalled()

    const cancel = Object.assign(new Error('cancelled'), { name: 'AbortError' })
    await expect(sharePublicSite(payload, async () => { throw cancel }, copy)).resolves.toBe('cancelled')
  })
})