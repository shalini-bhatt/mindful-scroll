export type PublicSharePayload = {
  title: string
  text: string
  url: string
}

export type ShareResult = 'shared' | 'copied' | 'cancelled'

export function publicSharePayload(origin: string): PublicSharePayload {
  return {
    title: 'Mind Scroll',
    text: 'A calmer view of your recorded YouTube viewing patterns.',
    url: new URL('/', origin).toString(),
  }
}

export async function sharePublicSite(
  payload: PublicSharePayload,
  share: ((value: PublicSharePayload) => Promise<void>) | undefined,
  copy: (url: string) => Promise<void>,
): Promise<ShareResult> {
  if (!share) {
    await copy(payload.url)
    return 'copied'
  }
  try {
    await share(payload)
    return 'shared'
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return 'cancelled'
    throw error
  }
}