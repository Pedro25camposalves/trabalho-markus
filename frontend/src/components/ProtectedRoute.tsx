import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  gerenteOnly?: boolean
}

export default function ProtectedRoute({ children, gerenteOnly = false }: Props) {
  const { isAuthenticated, isGerente } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (gerenteOnly && !isGerente) return <Navigate to="/dashboard" replace />

  return <>{children}</>
}
