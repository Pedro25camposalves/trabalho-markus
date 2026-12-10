import { useEffect, useState } from 'react'
import { Plus, Pencil, Users } from 'lucide-react'
import { listarFuncionarios, cadastrarFuncionario, atualizarFuncionario, alterarAtivoFuncionario } from '../api/funcionarios'
import type { FuncionarioResponse, FuncionarioRequest } from '../types'

export default function Funcionarios() {
  const [funcionarios, setFuncionarios] = useState<FuncionarioResponse[]>([])
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<FuncionarioResponse | null>(null)
  const [form, setForm] = useState<FuncionarioRequest>({ nome: '', login: '', senha: '', dtype: 'FUNCIONARIO' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function carregar() { listarFuncionarios().then(setFuncionarios).finally(() => setLoading(false)) }
  useEffect(() => { carregar() }, [])

  function abrirModal(f?: FuncionarioResponse) {
    setEditando(f ?? null)
    setForm(f ? { nome: f.nome, login: f.login, senha: '', dtype: f.role, nivelAcesso: f.nivelAcesso ?? '' } : { nome: '', login: '', senha: '', dtype: 'FUNCIONARIO' })
    setError(''); setModal(true)
  }

  async function salvar() {
    setError('')
    try {
      if (editando) await atualizarFuncionario(editando.id, form)
      else await cadastrarFuncionario(form)
      setModal(false); carregar()
    } catch (e: any) { setError(e.response?.data?.message ?? 'Erro.') }
  }

  async function toggleAtivo(f: FuncionarioResponse) {
    try { await alterarAtivoFuncionario(f.id, !f.ativo); carregar() }
    catch (e: any) { alert(e.response?.data?.message ?? 'Erro.') }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Funcionários</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => abrirModal()}><Plus size={16} />Novo Funcionário</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            {['Nome', 'Login', 'Perfil', 'Status', ''].map(h =>
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y">
            {funcionarios.map(f => (
              <tr key={f.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 flex items-center gap-2"><Users size={15} className="text-gray-400" /><span className="font-medium">{f.nome}</span></td>
                <td className="px-4 py-3 text-gray-600">{f.login}</td>
                <td className="px-4 py-3"><span className={`${f.role === 'GERENTE' ? 'badge-warning' : 'badge-success'}`}>{f.role === 'GERENTE' ? 'Gerente' : 'Funcionário'}</span></td>
                <td className="px-4 py-3"><span className={f.ativo ? 'badge-success' : 'badge-danger'}>{f.ativo ? 'Ativo' : 'Inativo'}</span></td>
                <td className="px-4 py-3 flex items-center gap-2">
                  <button onClick={() => abrirModal(f)} className="text-gray-400 hover:text-blue-600"><Pencil size={15} /></button>
                  <button onClick={() => toggleAtivo(f)} className={`text-xs px-2 py-1 rounded ${f.ativo ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}>
                    {f.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="font-bold text-lg mb-4">{editando ? 'Editar' : 'Novo'} Funcionário</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input className="input-field" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Login *</label>
                <input className="input-field" value={form.login} disabled={!!editando} onChange={e => setForm({...form, login: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Senha {editando ? '(deixar em branco para manter)' : '*'}</label>
                <input type="password" className="input-field" value={form.senha} onChange={e => setForm({...form, senha: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Perfil</label>
                <select className="input-field" value={form.dtype} onChange={e => setForm({...form, dtype: e.target.value})}>
                  <option value="FUNCIONARIO">Funcionário</option>
                  <option value="GERENTE">Gerente</option>
                </select></div>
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
