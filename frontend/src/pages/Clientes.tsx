import { useEffect, useState } from 'react'
import { Plus, Pencil, UserCircle, Search } from 'lucide-react'
import { listarClientes, cadastrarCliente, atualizarCliente } from '../api/clientes'
import type { ClienteResponse, ClienteRequest } from '../types'

export default function Clientes() {
  const [clientes, setClientes] = useState<ClienteResponse[]>([])
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<ClienteResponse | null>(null)
  const [form, setForm] = useState<ClienteRequest>({ nome: '', cpf: '', telefone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function carregar() {
    setLoading(true)
    listarClientes().then(setClientes).finally(() => setLoading(false))
  }

  useEffect(() => { carregar() }, [])

  const clientesFiltrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    (c.cpf && c.cpf.includes(busca))
  )

  function abrirModal(cliente?: ClienteResponse) {
    setEditando(cliente ?? null)
    setForm(cliente ? { nome: cliente.nome, cpf: cliente.cpf ?? '', telefone: cliente.telefone ?? '' } : { nome: '', cpf: '', telefone: '' })
    setError('')
    setModal(true)
  }

  async function salvar() {
    setError('')
    try {
      if (editando) await atualizarCliente(editando.id, form)
      else await cadastrarCliente(form)
      setModal(false)
      carregar()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Erro ao salvar cliente.')
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => abrirModal()}>
          <Plus size={16} />Novo Cliente
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input type="text" placeholder="Buscar por nome ou CPF..." value={busca}
          onChange={e => setBusca(e.target.value)} className="input-field pl-9 max-w-sm" />
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Nome', 'CPF', 'Telefone', 'Status', ''].map(h =>
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
            )}</tr>
          </thead>
          <tbody className="divide-y">
            {clientesFiltrados.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 flex items-center gap-2">
                  <UserCircle className="text-gray-400" size={18} />
                  <span className="font-medium">{c.nome}</span>
                </td>
                <td className="px-4 py-3 text-gray-600">{c.cpf ?? '—'}</td>
                <td className="px-4 py-3 text-gray-600">{c.telefone ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={c.ativo ? 'badge-success' : 'badge-danger'}>{c.ativo ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="px-4 py-3">
                  {c.nome !== 'Consumidor não identificado' && (
                    <button onClick={() => abrirModal(c)} className="text-gray-400 hover:text-blue-600"><Pencil size={15} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="font-bold text-lg mb-4">{editando ? 'Editar Cliente' : 'Novo Cliente'}</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input className="input-field" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                <input className="input-field" value={form.cpf} onChange={e => setForm({...form, cpf: e.target.value})} placeholder="000.000.000-00" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input className="input-field" value={form.telefone} onChange={e => setForm({...form, telefone: e.target.value})} placeholder="(00) 00000-0000" /></div>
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
