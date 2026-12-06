import { authCallbackUrl, safeAuthErrorMessage } from './auth'

type AuthOperationResult = { error: unknown | null }

type PasswordSignInClient = {
  signInWithPassword: (credentials: { email: string; password: string }) => Promise<AuthOperationResult>
}

type PasswordRecoveryClient = {
  resetPasswordForEmail: (email: string, options: { redirectTo: string }) => Promise<AuthOperationResult>
}

type PasswordUpdateClient = {
  updateUser: (attributes: { password: string }) => Promise<AuthOperationResult>
}

type OAuthClient = {
  signInWithOAuth: (input: {
    provider: 'google'
    options: { redirectTo: string }
  }) => Promise<AuthOperationResult>
}

export async function signInWithGoogle(auth: OAuthClient, origin: string): Promise<string | null> {
  try {
    const { error } = await auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: authCallbackUrl(origin) },
    })
    return error ? safeAuthErrorMessage(error, 'Could not start Google sign-in. Please try again.') : null
  } catch (error) {
    return safeAuthErrorMessage(error, 'Could not start Google sign-in. Please try again.')
  }
}

export async function signInWithSupabase(
  auth: PasswordSignInClient,
  email: string,
  password: string,
): Promise<string | null> {
  try {
    const { error } = await auth.signInWithPassword({ email, password })
    return error ? safeAuthErrorMessage(error, 'Sign in failed. Please try again.') : null
  } catch (error) {
    return safeAuthErrorMessage(error, 'Sign in failed. Please try again.')
  }
}

export async function sendPasswordRecovery(
  auth: PasswordRecoveryClient,
  email: string,
  origin: string,
): Promise<string> {
  try {
    const { error } = await auth.resetPasswordForEmail(email, {
      redirectTo: authCallbackUrl(origin, 'reset'),
    })
    return error
      ? safeAuthErrorMessage(error, 'Could not request a reset link. Please try again.')
      : 'If Supabase accepts that address, a reset message is on its way.'
  } catch (error) {
    return safeAuthErrorMessage(error, 'Could not request a reset link. Please try again.')
  }
}

export async function updateSupabasePassword(
  auth: PasswordUpdateClient,
  password: string,
): Promise<string | null> {
  try {
    const { error } = await auth.updateUser({ password })
    return error ? safeAuthErrorMessage(error, 'Password update failed. Please try again.') : null
  } catch (error) {
    return safeAuthErrorMessage(error, 'Password update failed. Please try again.')
  }
}
