import { useState } from 'react'
import { Download, BarChart3 } from 'lucide-react'
import { gerarRelatorioVendas } from '../api/relatorios'

export default function Relatorios() {
  const hoje = new Date().toISOString().split('T')[0]
  const mesInicio = hoje.substring(0, 7) + '-01'
  const [inicio, setInicio] = useState(mesInicio)
  const [fim, setFim] = useState(hoje)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGerar() {
    setError('')
    setLoading(true)
    try {
      await gerarRelatorioVendas(inicio, fim)
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Erro ao gerar relatório.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Relatórios</h1>

      <div className="max-w-md">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg"><BarChart3 className="text-blue-600" size={22} /></div>
            <div>
              <h2 className="font-semibold text-gray-900">Relatório de Vendas</h2>
              <p className="text-xs text-gray-500">Exportar em PDF</p>
            </div>
          </div>

          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
              <input type="date" className="input-field" value={inicio} onChange={e => setInicio(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
              <input type="date" className="input-field" value={fim} onChange={e => setFim(e.target.value)} />
            </div>
          </div>

          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleGerar} disabled={loading}>
            <Download size={16} />
            {loading ? 'Gerando...' : 'Gerar e Baixar PDF'}
          </button>
        </div>
      </div>
    </div>
  )
}
