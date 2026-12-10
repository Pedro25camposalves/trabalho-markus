import api from './axios'
import type { LoteResponse, DashboardResponse } from '../types'

export const listarEstoque = () =>
  api.get<LoteResponse[]>('/estoque').then(r => r.data)

export const lotesProximosVencimento = (dias = 5) =>
  api.get<LoteResponse[]>(`/estoque/vencendo?dias=${dias}`).then(r => r.data)

export const getDashboard = () =>
  api.get<DashboardResponse>('/relatorios/dashboard').then(r => r.data)
