import api from './axios'
import type { ProdutoResponse, ProdutoRequest, CategoriaResponse, CategoriaRequest } from '../types'

export const listarProdutos = () =>
  api.get<ProdutoResponse[]>('/produtos').then(r => r.data)

export const cadastrarProduto = (data: ProdutoRequest) =>
  api.post<ProdutoResponse>('/produtos', data).then(r => r.data)

export const atualizarProduto = (id: number, data: ProdutoRequest) =>
  api.put<ProdutoResponse>(`/produtos/${id}`, data).then(r => r.data)

export const inativarProduto = (id: number) =>
  api.delete(`/produtos/${id}`)

export const listarCategorias = () =>
  api.get<CategoriaResponse[]>('/categorias').then(r => r.data)

export const cadastrarCategoria = (data: CategoriaRequest) =>
  api.post<CategoriaResponse>('/categorias', data).then(r => r.data)
