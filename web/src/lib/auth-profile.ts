export type PublicAuthProfile = {
  name: string
  avatarUrl: string | null
}

function firstString(metadata: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = metadata[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return null
}

export function publicAuthProfile(email: string, value: unknown): PublicAuthProfile {
  const metadata = value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
  const name = firstString(metadata, ['display_name', 'full_name', 'name'])
    ?? (email.split('@')[0] || 'Mind Scroll user')
  const picture = firstString(metadata, ['avatar_url', 'picture'])
  let avatarUrl: string | null = null
  if (picture) {
    try {
      const url = new URL(picture)
      if (url.protocol === 'https:') avatarUrl = url.toString()
    } catch {
      avatarUrl = null
    }
  }
  return { name, avatarUrl }
}