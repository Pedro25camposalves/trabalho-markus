import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Package, AlertTriangle, TrendingUp, Plus } from 'lucide-react'
import { getDashboard } from '../api/estoque'
import { useAuth } from '../contexts/AuthContext'
import AlertBanner from '../components/AlertBanner'
import type { DashboardResponse } from '../types'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Carregando...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm">Bem-vindo, {user?.nome}</p>
        </div>
        <Link to="/vendas/nova" className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          Nova Venda
        </Link>
      </div>

      {data && <AlertBanner alertas={data.alertas} />}

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <ShoppingCart className="text-blue-600" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Vendas Hoje</p>
              <p className="text-2xl font-bold text-gray-900">{data?.vendasHoje ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <TrendingUp className="text-green-600" size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Hoje</p>
              <p className="text-2xl font-bold text-gray-900">
                R$ {(data?.totalHoje ?? 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${(data?.produtosComEstoqueBaixo ?? 0) > 0 ? 'bg-red-100' : 'bg-gray-100'}`}>
              <Package className={`${(data?.produtosComEstoqueBaixo ?? 0) > 0 ? 'text-red-600' : 'text-gray-500'}`} size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Estoque Baixo</p>
              <p className="text-2xl font-bold text-gray-900">{data?.produtosComEstoqueBaixo ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${(data?.lotesProximosVencimento ?? 0) > 0 ? 'bg-amber-100' : 'bg-gray-100'}`}>
              <AlertTriangle className={`${(data?.lotesProximosVencimento ?? 0) > 0 ? 'text-amber-600' : 'text-gray-500'}`} size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Lotes Vencendo</p>
              <p className="text-2xl font-bold text-gray-900">{data?.lotesProximosVencimento ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Atalhos */}
      <div className="card">
        <h2 className="font-semibold text-gray-700 mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/vendas/nova', label: 'Nova Venda', icon: <ShoppingCart size={20} />, color: 'blue' },
            { to: '/produtos',    label: 'Produtos',   icon: <Package size={20} />,      color: 'purple' },
            { to: '/estoque',     label: 'Estoque',    icon: <AlertTriangle size={20} />,color: 'amber' },
            { to: '/clientes',    label: 'Clientes',   icon: <TrendingUp size={20} />,   color: 'green' },
          ].map(item => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-gray-600 hover:text-blue-700"
            >
              {item.icon}
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
