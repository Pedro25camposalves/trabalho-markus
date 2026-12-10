import api from './axios'
import type { FornecedorResponse, FornecedorRequest, NfeResponse, NfeRequest, PedidoResponse, PedidoRequest } from '../types'

export const listarFornecedores = () =>
  api.get<FornecedorResponse[]>('/fornecedores').then(r => r.data)

export const cadastrarFornecedor = (data: FornecedorRequest) =>
  api.post<FornecedorResponse>('/fornecedores', data).then(r => r.data)

export const atualizarFornecedor = (id: number, data: FornecedorRequest) =>
  api.put<FornecedorResponse>(`/fornecedores/${id}`, data).then(r => r.data)

// NF-e
export const listarNfes = () =>
  api.get<NfeResponse[]>('/notas-fiscais').then(r => r.data)

export const cadastrarNfe = (data: NfeRequest) =>
  api.post<NfeResponse>('/notas-fiscais', data).then(r => r.data)

export const validarNfe = (id: number, data: NfeRequest) =>
  api.post<NfeResponse>(`/notas-fiscais/${id}/validar`, data).then(r => r.data)

// Pedidos
export const listarPedidos = () =>
  api.get<PedidoResponse[]>('/pedidos').then(r => r.data)

export const registrarPedido = (data: PedidoRequest) =>
  api.post<PedidoResponse>('/pedidos', data).then(r => r.data)

export const enviarPedido = (id: number) =>
  api.patch<PedidoResponse>(`/pedidos/${id}/enviar`).then(r => r.data)

export const receberPedido = (id: number) =>
  api.patch<PedidoResponse>(`/pedidos/${id}/receber`).then(r => r.data)

export const cancelarPedido = (id: number) =>
  api.patch<PedidoResponse>(`/pedidos/${id}/cancelar`).then(r => r.data)
