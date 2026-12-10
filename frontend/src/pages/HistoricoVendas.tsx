import { useEffect, useState } from 'react'
import { Eye, Search } from 'lucide-react'
import { listarVendas } from '../api/vendas'
import type { VendaResponse } from '../types'

const FORMA_LABEL: Record<string, string> = {
  DINHEIRO: 'Dinheiro', PIX: 'PIX', CARTAO_DEBITO: 'Débito', CARTAO_CREDITO: 'Crédito'
}

export default function HistoricoVendas() {
  const [vendas, setVendas] = useState<VendaResponse[]>([])
  const [busca, setBusca] = useState('')
  const [vendaSelecionada, setVendaSelecionada] = useState<VendaResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listarVendas().then(setVendas).finally(() => setLoading(false))
  }, [])

  const vendasFiltradas = vendas.filter(v =>
    v.clienteNome.toLowerCase().includes(busca.toLowerCase()) ||
    String(v.id).includes(busca)
  )

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Histórico de Vendas</h1>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input type="text" placeholder="Buscar por cliente ou nº da venda..." value={busca}
          onChange={e => setBusca(e.target.value)} className="input-field pl-9 max-w-sm" />
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['#', 'Data/Hora', 'Cliente', 'Funcionário', 'Forma', 'Parcelas', 'Total', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {vendasFiltradas.map(v => (
              <tr key={v.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-blue-700">#{v.id}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(v.dataHora).toLocaleString('pt-BR')}</td>
                <td className="px-4 py-3">{v.clienteNome}</td>
                <td className="px-4 py-3 text-gray-600">{v.funcionarioNome}</td>
                <td className="px-4 py-3">{FORMA_LABEL[v.formaPagamento] ?? v.formaPagamento}</td>
                <td className="px-4 py-3">{v.parcelas}x</td>
                <td className="px-4 py-3 font-semibold text-green-700">R$ {v.valorTotal.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setVendaSelecionada(v)} className="text-blue-500 hover:text-blue-700">
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {vendasFiltradas.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Nenhuma venda encontrada</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal detalhe */}
      {vendaSelecionada && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-lg">Venda #{vendaSelecionada.id}</h2>
                <button onClick={() => setVendaSelecionada(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div><span className="text-gray-500">Cliente:</span> <strong>{vendaSelecionada.clienteNome}</strong></div>
                <div><span className="text-gray-500">Funcionário:</span> <strong>{vendaSelecionada.funcionarioNome}</strong></div>
                <div><span className="text-gray-500">Pagamento:</span> <strong>{FORMA_LABEL[vendaSelecionada.formaPagamento]}</strong></div>
                <div><span className="text-gray-500">Parcelas:</span> <strong>{vendaSelecionada.parcelas}x R$ {vendaSelecionada.valorParcela?.toFixed(2)}</strong></div>
              </div>
              <table className="w-full text-sm border rounded-lg overflow-hidden">
                <thead className="bg-gray-50"><tr>
                  <th className="px-3 py-2 text-left">Produto</th>
                  <th className="px-3 py-2 text-right">Qtd</th>
                  <th className="px-3 py-2 text-right">Preço</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr></thead>
                <tbody className="divide-y">
                  {vendaSelecionada.itens.map(i => (
                    <tr key={i.id}>
                      <td className="px-3 py-2">{i.produtoNome}</td>
                      <td className="px-3 py-2 text-right">{i.quantidade}</td>
                      <td className="px-3 py-2 text-right">R$ {i.precoUnitario.toFixed(2)}</td>
                      <td className="px-3 py-2 text-right font-medium">R$ {i.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={3} className="px-3 py-2 font-bold text-right">Total:</td>
                    <td className="px-3 py-2 font-bold text-blue-700 text-right">R$ {vendaSelecionada.valorTotal.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
