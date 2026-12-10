import { useEffect, useState } from 'react'
import { AlertTriangle, Package } from 'lucide-react'
import { listarEstoque } from '../api/estoque'
import type { LoteResponse } from '../types'

export default function Estoque() {
  const [lotes, setLotes] = useState<LoteResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<'todos' | 'baixo' | 'vencendo'>('todos')

  useEffect(() => { listarEstoque().then(setLotes).finally(() => setLoading(false)) }, [])

  const lotesFiltrados = lotes.filter(l => {
    if (filtro === 'baixo') return l.estoqueBaixo
    if (filtro === 'vencendo') return l.proximoVencimento
    return true
  })

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Estoque</h1>

      <div className="flex gap-2 mb-4">
        {[
          { key: 'todos', label: 'Todos' },
          { key: 'baixo', label: `⚠ Estoque Baixo (${lotes.filter(l => l.estoqueBaixo).length})` },
          { key: 'vencendo', label: `⏱ Vencendo (${lotes.filter(l => l.proximoVencimento).length})` },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key as typeof filtro)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filtro === f.key ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >{f.label}</button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Produto', 'Quantidade', 'Estoque Mínimo', 'Data Validade', 'Entrada', 'Status'].map(h =>
              <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
            )}</tr>
          </thead>
          <tbody className="divide-y">
            {lotesFiltrados.map(l => (
              <tr key={l.id} className={`${l.estoqueBaixo || l.proximoVencimento ? 'bg-amber-50' : 'hover:bg-gray-50'}`}>
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  <Package size={15} className="text-gray-400" />
                  {l.produtoNome}
                </td>
                <td className={`px-4 py-3 font-bold ${l.estoqueBaixo ? 'text-red-600' : 'text-gray-900'}`}>
                  {l.quantidade}
                </td>
                <td className="px-4 py-3 text-gray-600">—</td>
                <td className={`px-4 py-3 ${l.proximoVencimento ? 'text-amber-600 font-medium' : 'text-gray-600'}`}>
                  {l.dataValidade ? new Date(l.dataValidade).toLocaleDateString('pt-BR') : '—'}
                </td>
                <td className="px-4 py-3 text-gray-600">{new Date(l.dataEntrada).toLocaleDateString('pt-BR')}</td>
                <td className="px-4 py-3">
                  {l.estoqueBaixo && <span className="badge-danger mr-1">Estoque Baixo</span>}
                  {l.proximoVencimento && <span className="badge-warning">Vencendo</span>}
                  {!l.estoqueBaixo && !l.proximoVencimento && <span className="badge-success">OK</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
