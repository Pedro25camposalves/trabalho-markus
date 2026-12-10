import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard, ShoppingCart, Package, Users, UserCircle,
  Truck, FileText, ClipboardList, BarChart3, LogOut, Store
} from 'lucide-react'
import type { ReactNode } from 'react'

interface NavItem { to: string; label: string; icon: ReactNode; gerenteOnly?: boolean }

const navItems: NavItem[] = [
  { to: '/dashboard',      label: 'Dashboard',         icon: <LayoutDashboard size={18} /> },
  { to: '/vendas/nova',    label: 'Nova Venda',         icon: <ShoppingCart size={18} /> },
  { to: '/vendas',         label: 'Histórico de Vendas',icon: <FileText size={18} /> },
  { to: '/produtos',       label: 'Produtos',           icon: <Package size={18} /> },
  { to: '/estoque',        label: 'Estoque',            icon: <Store size={18} /> },
  { to: '/clientes',       label: 'Clientes',           icon: <UserCircle size={18} /> },
  { to: '/fornecedores',   label: 'Fornecedores',       icon: <Truck size={18} />,        gerenteOnly: true },
  { to: '/notas-fiscais',  label: 'Notas Fiscais',      icon: <ClipboardList size={18} />, gerenteOnly: true },
  { to: '/pedidos',        label: 'Pedidos',            icon: <FileText size={18} />,     gerenteOnly: true },
  { to: '/funcionarios',   label: 'Funcionários',       icon: <Users size={18} />,        gerenteOnly: true },
  { to: '/relatorios',     label: 'Relatórios',         icon: <BarChart3 size={18} />,    gerenteOnly: true },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { user, isGerente, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-xl font-bold">🛒 GiroSmart</h1>
          <p className="text-blue-300 text-xs mt-1">Gestão de Vendas e Estoque</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.filter(item => !item.gerenteOnly || isGerente).map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-700 text-white font-medium'
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="p-4 border-t border-blue-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
              {user?.nome.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.nome}</p>
              <p className="text-xs text-blue-300">{isGerente ? 'Gerente' : 'Funcionário'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-blue-200 hover:text-white text-sm py-2 px-3 rounded hover:bg-blue-800 transition-colors"
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
