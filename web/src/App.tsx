import { useRoutes } from 'react-router-dom'
import { useApp } from './context/AppState'
import { LoadingView } from './pages'
import { createAppRoutes } from './app-routes'
import './App.css'

export default function App() {
  const { ready, user, bundle } = useApp()
  const hasWorkspace = Boolean(user && bundle)
  const entry = hasWorkspace ? '/app' : '/login'
  const routes = useRoutes(createAppRoutes(hasWorkspace, entry))
  if (!ready) return <LoadingView />

  return routes
}
