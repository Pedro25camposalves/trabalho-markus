import api from './axios'
import type { ClienteResponse, ClienteRequest } from '../types'

export const listarClientes = () =>
  api.get<ClienteResponse[]>('/clientes').then(r => r.data)

export const cadastrarCliente = (data: ClienteRequest) =>
  api.post<ClienteResponse>('/clientes', data).then(r => r.data)

export const atualizarCliente = (id: number, data: ClienteRequest) =>
  api.put<ClienteResponse>(`/clientes/${id}`, data).then(r => r.data)

export const inativarCliente = (id: number) =>
  api.delete(`/clientes/${id}`)
