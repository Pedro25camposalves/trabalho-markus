import { useEffect, useState } from 'react'
import { Plus, CheckCircle, XCircle } from 'lucide-react'
import { listarNfes, cadastrarNfe, validarNfe } from '../api/fornecedores'
import { listarFornecedores } from '../api/fornecedores'
import { listarProdutos } from '../api/produtos'
import type { NfeResponse, NfeRequest, FornecedorResponse, ProdutoResponse } from '../types'

export default function NotasFiscais() {
  const [nfes, setNfes] = useState<NfeResponse[]>([])
  const [fornecedores, setFornecedores] = useState<FornecedorResponse[]>([])
  const [produtos, setProdutos] = useState<ProdutoResponse[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<NfeRequest>({ numero: '', chaveAcesso: '', dataEmissao: '', fornecedorId: 0, produtoId: undefined, quantidade: 0 })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function carregar() {
    const [ns, fs, ps] = await Promise.all([listarNfes(), listarFornecedores(), listarProdutos()])
    setNfes(ns); setFornecedores(fs); setProdutos(ps); setLoading(false)
  }

  useEffect(() => { carregar() }, [])

  async function salvar() {
    setError('')
    try {
      await cadastrarNfe(form); setModal(false); carregar()
    } catch (e: any) { setError(e.response?.data?.message ?? 'Erro.') }
  }

  async function handleValidar(id: number, nfe: NfeResponse) {
    try {
      await validarNfe(id, {
        numero: nfe.numero, chaveAcesso: nfe.chaveAcesso,
        dataEmissao: nfe.dataEmissao, fornecedorId: nfe.fornecedorId
      })
      carregar()
    } catch (e: any) { alert(e.response?.data?.message ?? 'Erro ao validar.') }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notas Fiscais de Entrada</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setForm({ numero: '', chaveAcesso: '', dataEmissao: '', fornecedorId: fornecedores[0]?.id ?? 0 }); setError(''); setModal(true) }}><Plus size={16} />Nova NF-e</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            {['Nº', 'Fornecedor', 'Data Emissão', 'SEFAZ', ''].map(h =>
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y">
            {nfes.map(n => (
              <tr key={n.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{n.numero}</td>
                <td className="px-4 py-3">{n.fornecedorNome}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(n.dataEmissao).toLocaleDateString('pt-BR')}</td>
                <td className="px-4 py-3">
                  {n.statusValidacaoSefaz
                    ? <span className="badge-success flex items-center gap-1 w-fit"><CheckCircle size={12} />Validada</span>
                    : <span className="badge-warning flex items-center gap-1 w-fit"><XCircle size={12} />Pendente</span>}
                </td>
                <td className="px-4 py-3">
                  {!n.statusValidacaoSefaz && (
                    <button onClick={() => handleValidar(n.id, n)} className="text-xs btn-secondary py-1 px-2">
                      Validar SEFAZ
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="font-bold text-lg mb-4">Nova Nota Fiscal</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Número NF</label>
                <input className="input-field" value={form.numero} onChange={e => setForm({...form, numero: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Chave de Acesso (44 chars)</label>
                <input className="input-field" value={form.chaveAcesso} onChange={e => setForm({...form, chaveAcesso: e.target.value})} maxLength={44} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Data Emissão</label>
                <input type="date" className="input-field" value={form.dataEmissao} onChange={e => setForm({...form, dataEmissao: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor</label>
                <select className="input-field" value={form.fornecedorId} onChange={e => setForm({...form, fornecedorId: Number(e.target.value)})}>
                  {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Produto (opcional)</label>
                <select className="input-field" value={form.produtoId ?? ''} onChange={e => setForm({...form, produtoId: e.target.value ? Number(e.target.value) : undefined})}>
                  <option value="">Selecionar produto...</option>
                  {produtos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select></div>
              {form.produtoId && (
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                  <input type="number" className="input-field" value={form.quantidade} onChange={e => setForm({...form, quantidade: Number(e.target.value)})} /></div>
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
