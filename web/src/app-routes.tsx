import { Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { InstallGuide } from './components/InstallGuide'
import {
  AccessPage,
  AuthCallbackPage,
  AttentionPage,
  ContentPage,
  InsightsLayout,
  InterventionsPage,
  OverviewPage,
  PreferencesPage,
  ResetPage,
  ReportsPage,
  SettingsLayout,
  SettingsPage,
} from './pages'

export function createAppRoutes(hasWorkspace: boolean, entry: '/app' | '/login'): RouteObject[] {
  return [
    { path: '/', element: <Navigate to={entry} replace /> },
    { path: '/login', element: hasWorkspace ? <Navigate to="/app" replace /> : <AccessPage mode="login" /> },
    { path: '/signup', element: hasWorkspace ? <Navigate to="/app" replace /> : <AccessPage mode="signup" /> },
    { path: '/auth/callback', element: <AuthCallbackPage /> },
    { path: '/reset', element: <ResetPage /> },
    { path: '/install', element: <InstallGuide /> },
    {
      path: '/app',
      element: hasWorkspace ? <AppShell /> : <Navigate to="/login" replace />,
      children: [
        { index: true, element: <OverviewPage /> },
        {
          path: 'insights',
          element: <InsightsLayout />,
          children: [
            { index: true, element: <Navigate to="attention" replace /> },
            { path: 'attention', element: <AttentionPage /> },
            { path: 'reports', element: <ReportsPage /> },
          ],
        },
        { path: 'content', element: <ContentPage /> },
        {
          path: 'settings',
          element: <SettingsLayout />,
          children: [
            { index: true, element: <Navigate to="preferences" replace /> },
            { path: 'preferences', element: <PreferencesPage /> },
            { path: 'interventions', element: <InterventionsPage /> },
            { path: 'account', element: <SettingsPage /> },
          ],
        },
        { path: 'analytics', element: <Navigate to="/app/insights/attention" replace /> },
        { path: 'reports', element: <Navigate to="/app/insights/reports" replace /> },
        { path: 'preferences', element: <Navigate to="/app/settings/preferences" replace /> },
        { path: 'interventions', element: <Navigate to="/app/settings/interventions" replace /> },
      ],
    },
    { path: '*', element: <Navigate to={entry} replace /> },
  ]
}
