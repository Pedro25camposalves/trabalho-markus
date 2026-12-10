import api from './axios'
import type { VendaResponse, VendaRequest } from '../types'

export const listarVendas = () =>
  api.get<VendaResponse[]>('/vendas').then(r => r.data)

export const buscarVenda = (id: number) =>
  api.get<VendaResponse>(`/vendas/${id}`).then(r => r.data)

export const registrarVenda = (data: VendaRequest) =>
  api.post<VendaResponse>('/vendas', data).then(r => r.data)

export const vendasPorCliente = (clienteId: number) =>
  api.get<VendaResponse[]>(`/vendas/cliente/${clienteId}`).then(r => r.data)
