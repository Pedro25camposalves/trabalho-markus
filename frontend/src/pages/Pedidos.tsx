import { useEffect, useState } from 'react'
import { Plus, Send, CheckCircle, XCircle } from 'lucide-react'
import { listarPedidos, registrarPedido, enviarPedido, receberPedido, cancelarPedido } from '../api/fornecedores'
import { listarFornecedores } from '../api/fornecedores'
import { listarProdutos } from '../api/produtos'
import type { PedidoResponse, FornecedorResponse, ProdutoResponse } from '../types'

const STATUS_LABEL: Record<string, string> = {
  ABERTO: 'Aberto', ENVIADO: 'Enviado', RECEBIDO: 'Recebido', CANCELADO: 'Cancelado'
}
const STATUS_CLASS: Record<string, string> = {
  ABERTO: 'badge-warning', ENVIADO: 'badge-success', RECEBIDO: 'badge-success', CANCELADO: 'badge-danger'
}

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([])
  const [fornecedores, setFornecedores] = useState<FornecedorResponse[]>([])
  const [produtos, setProdutos] = useState<ProdutoResponse[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ fornecedorId: 0, produtoIds: [] as number[], observacao: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function carregar() {
    const [ps, fs, prods] = await Promise.all([listarPedidos(), listarFornecedores(), listarProdutos()])
    setPedidos(ps); setFornecedores(fs); setProdutos(prods); setLoading(false)
  }
  useEffect(() => { carregar() }, [])

  async function salvar() {
    setError('')
    try { await registrarPedido(form); setModal(false); carregar() }
    catch (e: any) { setError(e.response?.data?.message ?? 'Erro.') }
  }

  function toggleProduto(id: number) {
    setForm(prev => ({
      ...prev,
      produtoIds: prev.produtoIds.includes(id)
        ? prev.produtoIds.filter(p => p !== id)
        : [...prev.produtoIds, id]
    }))
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Pedidos a Fornecedor</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setForm({ fornecedorId: fornecedores[0]?.id ?? 0, produtoIds: [], observacao: '' }); setError(''); setModal(true) }}><Plus size={16} />Novo Pedido</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            {['#', 'Fornecedor', 'Data', 'Produtos', 'Status', 'Ações'].map(h =>
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y">
            {pedidos.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">#{p.id}</td>
                <td className="px-4 py-3">{p.fornecedorNome}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(p.dataPedido).toLocaleDateString('pt-BR')}</td>
                <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{p.produtos.join(', ')}</td>
                <td className="px-4 py-3"><span className={STATUS_CLASS[p.status]}>{STATUS_LABEL[p.status]}</span></td>
                <td className="px-4 py-3 flex items-center gap-1">
                  {p.status === 'ABERTO' && <button onClick={() => enviarPedido(p.id).then(carregar)} className="p-1 text-blue-500 hover:bg-blue-50 rounded" title="Enviar"><Send size={14} /></button>}
                  {p.status === 'ENVIADO' && <button onClick={() => receberPedido(p.id).then(carregar)} className="p-1 text-green-500 hover:bg-green-50 rounded" title="Confirmar recebimento"><CheckCircle size={14} /></button>}
                  {['ABERTO','ENVIADO'].includes(p.status) && <button onClick={() => cancelarPedido(p.id).then(carregar)} className="p-1 text-red-400 hover:bg-red-50 rounded" title="Cancelar"><XCircle size={14} /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="font-bold text-lg mb-4">Novo Pedido</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor *</label>
                <select className="input-field" value={form.fornecedorId} onChange={e => setForm({...form, fornecedorId: Number(e.target.value)})}>
                  {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Produtos *</label>
                <div className="border rounded-lg max-h-40 overflow-y-auto divide-y">
                  {produtos.map(p => (
                    <label key={p.id} className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50">
                      <input type="checkbox" checked={form.produtoIds.includes(p.id)} onChange={() => toggleProduto(p.id)} />
                      <span className="text-sm">{p.nome}</span>
                    </label>
                  ))}
                </div></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Observação</label>
                <textarea className="input-field" rows={2} value={form.observacao} onChange={e => setForm({...form, observacao: e.target.value})} /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button className="btn-secondary flex-1" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn-primary flex-1" onClick={salvar} disabled={form.produtoIds.length === 0}>Registrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
