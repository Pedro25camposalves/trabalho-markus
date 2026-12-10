import api from './axios'
import type { FuncionarioResponse, FuncionarioRequest } from '../types'

export const listarFuncionarios = () =>
  api.get<FuncionarioResponse[]>('/funcionarios').then(r => r.data)

export const cadastrarFuncionario = (data: FuncionarioRequest) =>
  api.post<FuncionarioResponse>('/funcionarios', data).then(r => r.data)

export const atualizarFuncionario = (id: number, data: FuncionarioRequest) =>
  api.put<FuncionarioResponse>(`/funcionarios/${id}`, data).then(r => r.data)

export const alterarAtivoFuncionario = (id: number, ativo: boolean) =>
  api.patch(`/funcionarios/${id}/ativo?ativo=${ativo}`)
