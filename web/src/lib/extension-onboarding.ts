import type { ConnectedDevice } from './cloud'

type InstallEnvironment = {
  VITE_CHROME_WEB_STORE_URL?: string
  VITE_EXTENSION_BETA_ZIP_URL?: string
}

export const DEFAULT_EXTENSION_BETA_ZIP_URL = '/downloads/mind-scroll-extension-beta.zip'

export type ExtensionInstallConfig = {
  chromeWebStoreUrl: string | null
  betaZipUrl: string | null
}

export function normalizeHttpsUrl(value: string | undefined): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null
    return url.toString()
  } catch {
    return null
  }
}

export function normalizeDownloadUrl(value: string | undefined): string | null {
  if (!value?.trim()) return null
  const trimmed = value.trim()
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) return trimmed
  return normalizeHttpsUrl(trimmed)
}

export function resolveExtensionInstallConfig(environment: InstallEnvironment): ExtensionInstallConfig {
  return {
    chromeWebStoreUrl: normalizeHttpsUrl(environment.VITE_CHROME_WEB_STORE_URL),
    betaZipUrl: normalizeDownloadUrl(environment.VITE_EXTENSION_BETA_ZIP_URL) ?? DEFAULT_EXTENSION_BETA_ZIP_URL,
  }
}

export const extensionInstallConfig = resolveExtensionInstallConfig(import.meta.env)

export function hasActiveExtensionDevice(devices: readonly Pick<ConnectedDevice, 'revokedAt'>[]): boolean {
  return devices.some((device) => device.revokedAt === null)
}

export function hasVerifiedActiveExtensionDevice(
  devices: readonly Pick<ConnectedDevice, 'revokedAt'>[],
  status: 'not-configured' | 'loading' | 'ready' | 'error',
  belongsToCurrentAccount: boolean,
): boolean {
  return status === 'ready' && belongsToCurrentAccount && hasActiveExtensionDevice(devices)
}

export function hasPendingPairing(
  pending: { userId: string; expiresAt: string } | null,
  currentUserId: string | null,
  now = Date.now(),
): boolean {
  if (!pending || !currentUserId || pending.userId !== currentUserId) return false
  const expiry = Date.parse(pending.expiresAt)
  return Number.isFinite(expiry) && expiry > now
}