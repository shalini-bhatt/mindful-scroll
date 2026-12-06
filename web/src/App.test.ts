import { describe, expect, it } from 'vitest'
import { matchRoutes, Navigate } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { createAppRoutes } from './app-routes'
import { InstallGuide } from './components/InstallGuide'
import { AuthCallbackPage, ResetPage } from './pages'

describe('application authentication routes', () => {
  it('protects dashboard routes and sends signed-in users away from login', () => {
    const signedOutMatch = matchRoutes(createAppRoutes(false, '/login'), '/app/settings/account')
    expect(signedOutMatch?.[0].route.element).toMatchObject({
      type: Navigate,
      props: { to: '/login', replace: true },
    })

    const signedInMatch = matchRoutes(createAppRoutes(true, '/app'), '/app/settings/account')
    expect(signedInMatch?.[0].route.element).toMatchObject({ type: AppShell })
    expect(matchRoutes(createAppRoutes(true, '/app'), '/login')?.[0].route.element).toMatchObject({
      type: Navigate,
      props: { to: '/app', replace: true },
    })
  })

  it('keeps recovery and callback routes public so they can establish a session', () => {
    const routes = createAppRoutes(false, '/login')
    expect(matchRoutes(routes, '/auth/callback')?.[0].route.element).toMatchObject({ type: AuthCallbackPage })
    expect(matchRoutes(routes, '/reset')?.[0].route.element).toMatchObject({ type: ResetPage })
  })

  it('keeps the installation guide publicly reachable', () => {
    expect(matchRoutes(createAppRoutes(false, '/login'), '/install')?.[0].route.element).toMatchObject({ type: InstallGuide })
  })
})
