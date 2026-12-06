export type EmailOtpType = 'signup' | 'invite' | 'magiclink' | 'recovery' | 'email_change' | 'email'

type CallbackSession = { user: { id: string } }

export type AuthCallbackClient = {
  verifyOtp: (input: { token_hash: string; type: EmailOtpType }) => Promise<{ session: CallbackSession | null; error: Error | null }>
  exchangeCodeForSession: (code: string, flowId?: string) => Promise<{
    session: CallbackSession | null
    redirectType?: string | null
    error: Error | null
  }>
  setSession: (tokens: { access_token: string; refresh_token: string }) => Promise<{ session: CallbackSession | null; error: Error | null }>
  getUser: () => Promise<{ user: { id: string } | null; error: Error | null }>
}

export type AuthCallbackResult =
  | { kind: 'confirmed' }
  | { kind: 'authenticated'; userId: string; recovery: boolean }

export function authCallbackErrorMessage(callbackUrl: URL): string | null {
  const params = callbackUrl.searchParams
  const hashParams = new URLSearchParams(callbackUrl.hash.replace(/^#/, ''))
  const error = params.get('error_code') ?? params.get('error') ?? hashParams.get('error_code') ?? hashParams.get('error')
  if (!error) return null
  if (error === 'access_denied' || error === 'user_cancelled') {
    return 'Google sign-in was cancelled. You can try again or use email and password.'
  }
  return 'Google could not complete sign-in. Please try again or use email and password.'
}

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value === 'signup'
    || value === 'invite'
    || value === 'magiclink'
    || value === 'recovery'
    || value === 'email_change'
    || value === 'email'
}

export async function resolveAuthCallback(
  auth: AuthCallbackClient,
  callbackUrl: URL,
): Promise<AuthCallbackResult> {
  const params = callbackUrl.searchParams
  const hashParams = new URLSearchParams(callbackUrl.hash.replace(/^#/, ''))
  const callbackType = params.get('type') ?? hashParams.get('type')
  const requestsRecovery = params.get('next') === '/reset' || callbackType === 'recovery'
  const tokenHash = params.get('token_hash')
  const code = params.get('code')
  const flowId = params.get('sb_flow_id') ?? undefined
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')
  const hasAuthCredential = Boolean(tokenHash || code || (accessToken && refreshToken))

  if (
    params.has('error')
    || params.has('error_code')
    || params.has('error_description')
    || hashParams.has('error')
    || hashParams.has('error_code')
    || hashParams.has('error_description')
  ) {
    throw new Error('The authentication provider rejected this callback.')
  }

  let session: CallbackSession | null = null
  let recovery = false
  if (tokenHash) {
    if (!isEmailOtpType(callbackType)) throw new Error('Unsupported confirmation link type.')
    const result = await auth.verifyOtp({ token_hash: tokenHash, type: callbackType })
    if (result.error) throw result.error
    session = result.session
    recovery = callbackType === 'recovery'
  } else if (code) {
    const exchanged = flowId
      ? await auth.exchangeCodeForSession(code, flowId)
      : await auth.exchangeCodeForSession(code)
    if (exchanged.error) throw exchanged.error
    session = exchanged.session
    recovery = exchanged.redirectType === 'recovery'
  } else if (accessToken && refreshToken) {
    const restored = await auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })
    if (restored.error) throw restored.error
    session = restored.session
    recovery = callbackType === 'recovery'
  } else {
    throw new Error('This callback is missing its authentication credentials.')
  }

  if (!session) {
    if (hasAuthCredential && (callbackType === 'signup' || callbackType === 'email')) {
      return { kind: 'confirmed' }
    }
    throw new Error('No valid session was established by this link.')
  }

  if (requestsRecovery && !recovery) {
    throw new Error('A valid password recovery link is required.')
  }
  if (recovery && callbackType && callbackType !== 'recovery') {
    throw new Error('The authentication callback type does not match the recovery link.')
  }

  const currentUser = await auth.getUser()
  if (currentUser.error) throw currentUser.error
  if (!currentUser.user) throw new Error('The callback session could not be verified.')

  return { kind: 'authenticated', userId: currentUser.user.id, recovery }
}
