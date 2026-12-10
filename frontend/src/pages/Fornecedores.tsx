import { useEffect, useState } from 'react'
import { Plus, Pencil, Truck } from 'lucide-react'
import { listarFornecedores, cadastrarFornecedor, atualizarFornecedor } from '../api/fornecedores'
import type { FornecedorResponse, FornecedorRequest } from '../types'

export default function Fornecedores() {
  const [fornecedores, setFornecedores] = useState<FornecedorResponse[]>([])
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<FornecedorResponse | null>(null)
  const [form, setForm] = useState<FornecedorRequest>({ nome: '', cnpj: '', telefone: '', email: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function carregar() { listarFornecedores().then(setFornecedores).finally(() => setLoading(false)) }
  useEffect(() => { carregar() }, [])

  function abrirModal(f?: FornecedorResponse) {
    setEditando(f ?? null)
    setForm(f ? { nome: f.nome, cnpj: f.cnpj ?? '', telefone: f.telefone ?? '', email: f.email ?? '' } : { nome: '', cnpj: '', telefone: '', email: '' })
    setError(''); setModal(true)
  }

  async function salvar() {
    setError('')
    try {
      if (editando) await atualizarFornecedor(editando.id, form)
      else await cadastrarFornecedor(form)
      setModal(false); carregar()
    } catch (e: any) { setError(e.response?.data?.message ?? 'Erro ao salvar.') }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Fornecedores</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => abrirModal()}><Plus size={16} />Novo Fornecedor</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {fornecedores.map(f => (
          <div key={f.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-blue-100 rounded-lg"><Truck className="text-blue-600" size={18} /></div>
              <button onClick={() => abrirModal(f)} className="text-gray-400 hover:text-blue-600"><Pencil size={15} /></button>
            </div>
            <h3 className="font-semibold">{f.nome}</h3>
            <p className="text-xs text-gray-500 mt-1">{f.cnpj ?? '—'}</p>
            <p className="text-xs text-gray-500">{f.telefone ?? '—'}</p>
            <p className="text-xs text-gray-500">{f.email ?? '—'}</p>
          </div>
        ))}
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="font-bold text-lg mb-4">{editando ? 'Editar' : 'Novo'} Fornecedor</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              {[
                { label: 'Nome *', key: 'nome', type: 'text' },
                { label: 'CNPJ', key: 'cnpj', type: 'text' },
                { label: 'Telefone', key: 'telefone', type: 'text' },
                { label: 'E-mail', key: 'email', type: 'email' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  <input type={field.type} className="input-field"
                    value={(form as any)[field.key]}
                    onChange={e => setForm({ ...form, [field.key]: e.target.value })} />
                </div>
              ))}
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
