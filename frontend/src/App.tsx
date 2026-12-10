import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

// Páginas públicas
import Login from './pages/Login'

// Páginas autenticadas (Funcionário + Gerente)
import Dashboard from './pages/Dashboard'
import NovaVenda from './pages/NovaVenda'
import HistoricoVendas from './pages/HistoricoVendas'
import Produtos from './pages/Produtos'
import Estoque from './pages/Estoque'
import Clientes from './pages/Clientes'

// Páginas restritas a GERENTE
import Fornecedores from './pages/Fornecedores'
import NotasFiscais from './pages/NotasFiscais'
import Funcionarios from './pages/Funcionarios'
import Pedidos from './pages/Pedidos'
import Relatorios from './pages/Relatorios'

function AppRoutes() {
  return (
    <Routes>
      {/* Rota pública */}
      <Route path="/login" element={<Login />} />

      {/* Rotas autenticadas — Funcionário e Gerente */}
      <Route path="/dashboard" element={
        <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
      } />
      <Route path="/vendas/nova" element={
        <ProtectedRoute><Layout><NovaVenda /></Layout></ProtectedRoute>
      } />
      <Route path="/vendas" element={
        <ProtectedRoute><Layout><HistoricoVendas /></Layout></ProtectedRoute>
      } />
      <Route path="/produtos" element={
        <ProtectedRoute><Layout><Produtos /></Layout></ProtectedRoute>
      } />
      <Route path="/estoque" element={
        <ProtectedRoute><Layout><Estoque /></Layout></ProtectedRoute>
      } />
      <Route path="/clientes" element={
        <ProtectedRoute><Layout><Clientes /></Layout></ProtectedRoute>
      } />

      {/* Rotas restritas a GERENTE */}
      <Route path="/fornecedores" element={
        <ProtectedRoute gerenteOnly><Layout><Fornecedores /></Layout></ProtectedRoute>
      } />
      <Route path="/notas-fiscais" element={
        <ProtectedRoute gerenteOnly><Layout><NotasFiscais /></Layout></ProtectedRoute>
      } />
      <Route path="/pedidos" element={
        <ProtectedRoute gerenteOnly><Layout><Pedidos /></Layout></ProtectedRoute>
      } />
      <Route path="/funcionarios" element={
        <ProtectedRoute gerenteOnly><Layout><Funcionarios /></Layout></ProtectedRoute>
      } />
      <Route path="/relatorios" element={
        <ProtectedRoute gerenteOnly><Layout><Relatorios /></Layout></ProtectedRoute>
      } />

      {/* Redirecionar raiz */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
