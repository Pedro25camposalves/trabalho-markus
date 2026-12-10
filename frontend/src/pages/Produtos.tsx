import { useEffect, useState } from 'react'
import { Plus, Pencil, Package } from 'lucide-react'
import { listarProdutos, cadastrarProduto, atualizarProduto, listarCategorias } from '../api/produtos'
import { useAuth } from '../contexts/AuthContext'
import type { ProdutoResponse, ProdutoRequest, CategoriaResponse } from '../types'

export default function Produtos() {
  const { isGerente } = useAuth()
  const [produtos, setProdutos] = useState<ProdutoResponse[]>([])
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<ProdutoResponse | null>(null)
  const [form, setForm] = useState<ProdutoRequest>({ nome: '', descricao: '', precoVenda: 0, estoqueMinimo: 0, categoriaId: 0, quantidadeInicial: 0 })
  const [error, setError] = useState('')

  async function carregar() {
    setLoading(true)
    const [ps, cs] = await Promise.all([listarProdutos(), listarCategorias()])
    setProdutos(ps)
    setCategorias(cs)
    setLoading(false)
  }

  useEffect(() => { carregar() }, [])

  function abrirModal(produto?: ProdutoResponse) {
    if (produto) {
      setEditando(produto)
      setForm({ nome: produto.nome, descricao: produto.descricao ?? '', precoVenda: produto.precoVenda, estoqueMinimo: produto.estoqueMinimo, categoriaId: produto.categoriaId, quantidadeInicial: 0 })
    } else {
      setEditando(null)
      setForm({ nome: '', descricao: '', precoVenda: 0, estoqueMinimo: 0, categoriaId: categorias[0]?.id ?? 0, quantidadeInicial: 0 })
    }
    setError('')
    setModal(true)
  }

  async function salvar() {
    setError('')
    try {
      if (editando) await atualizarProduto(editando.id, form)
      else await cadastrarProduto(form)
      setModal(false)
      carregar()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Erro ao salvar produto.')
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
        {isGerente && (
          <button className="btn-primary flex items-center gap-2" onClick={() => abrirModal()}>
            <Plus size={16} />Novo Produto
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {produtos.map(p => (
          <div key={p.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-blue-100 rounded-lg"><Package className="text-blue-600" size={18} /></div>
              <div className="flex items-center gap-2">
                {p.estoqueAtual <= p.estoqueMinimo && <span className="badge-danger">Estoque Baixo</span>}
                {isGerente && (
                  <button onClick={() => abrirModal(p)} className="text-gray-400 hover:text-blue-600">
                    <Pencil size={15} />
                  </button>
                )}
              </div>
            </div>
            <h3 className="font-semibold text-gray-900">{p.nome}</h3>
            <p className="text-xs text-gray-500 mb-3">{p.categoriaNome}</p>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-blue-700">R$ {p.precoVenda.toFixed(2)}</span>
              <span className={`text-sm font-medium ${p.estoqueAtual <= p.estoqueMinimo ? 'text-red-600' : 'text-green-600'}`}>
                Estoque: {p.estoqueAtual}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="font-bold text-lg mb-4">{editando ? 'Editar Produto' : 'Novo Produto'}</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input className="input-field" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea className="input-field" rows={2} value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda</label>
                  <input type="number" step="0.01" className="input-field" value={form.precoVenda} onChange={e => setForm({...form, precoVenda: Number(e.target.value)})} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mínimo</label>
                  <input type="number" className="input-field" value={form.estoqueMinimo} onChange={e => setForm({...form, estoqueMinimo: Number(e.target.value)})} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select className="input-field" value={form.categoriaId} onChange={e => setForm({...form, categoriaId: Number(e.target.value)})}>
                  {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select></div>
              {!editando && (
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Quantidade Inicial</label>
                  <input type="number" className="input-field" value={form.quantidadeInicial} onChange={e => setForm({...form, quantidadeInicial: Number(e.target.value)})} /></div>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button className="btn-secondary flex-1" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn-primary flex-1" onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
