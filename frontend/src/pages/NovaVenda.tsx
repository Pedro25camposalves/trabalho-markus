import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Trash2, CheckCircle, AlertTriangle } from 'lucide-react'
import { listarClientes } from '../api/clientes'
import { listarProdutos } from '../api/produtos'
import { registrarVenda } from '../api/vendas'
import AlertBanner from '../components/AlertBanner'
import type { ClienteResponse, ProdutoResponse, ItemVendaRequest, FormaPagamento } from '../types'

type Step = 1 | 2 | 3

interface CarrinhoProduto extends ItemVendaRequest { nome: string; precoUnitario: number }

const FORMAS: { value: FormaPagamento; label: string }[] = [
  { value: 'DINHEIRO',      label: 'Dinheiro' },
  { value: 'PIX',           label: 'PIX' },
  { value: 'CARTAO_DEBITO', label: 'Cartão de Débito' },
  { value: 'CARTAO_CREDITO',label: 'Cartão de Crédito' },
]

export default function NovaVenda() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(1)

  // Step 1 — cliente
  const [clientes, setClientes] = useState<ClienteResponse[]>([])
  const [clienteSelecionado, setClienteSelecionado] = useState<ClienteResponse | null>(null)
  const [clientePadrao, setClientePadrao] = useState(false)
  const [buscaCliente, setBuscaCliente] = useState('')

  // Step 2 — itens
  const [produtos, setProdutos] = useState<ProdutoResponse[]>([])
  const [buscaProduto, setBuscaProduto] = useState('')
  const [carrinho, setCarrinho] = useState<CarrinhoProduto[]>([])

  // Step 3 — pagamento
  const [forma, setForma] = useState<FormaPagamento>('DINHEIRO')
  const [parcelas, setParcelas] = useState(1)

  // Resultado
  const [loading, setLoading] = useState(false)
  const [alertas, setAlertas] = useState<string[]>([])
  const [vendaConcluidaId, setVendaConcluidaId] = useState<number | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listarClientes().then(setClientes).catch(console.error)
    listarProdutos().then(setProdutos).catch(console.error)
  }, [])

  const clientesFiltrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(buscaCliente.toLowerCase()) ||
    (c.cpf && c.cpf.includes(buscaCliente))
  )

  const produtosFiltrados = produtos.filter(p =>
    p.nome.toLowerCase().includes(buscaProduto.toLowerCase()) && p.ativo
  )

  const totalCarrinho = carrinho.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)

  function adicionarProduto(produto: ProdutoResponse) {
    setCarrinho(prev => {
      const existente = prev.find(i => i.produtoId === produto.id)
      if (existente) {
        return prev.map(i => i.produtoId === produto.id
          ? { ...i, quantidade: Math.min(i.quantidade + 1, produto.estoqueAtual) }
          : i)
      }
      return [...prev, { produtoId: produto.id, nome: produto.nome, quantidade: 1, precoUnitario: produto.precoVenda }]
    })
  }

  function removerProduto(produtoId: number) {
    setCarrinho(prev => prev.filter(i => i.produtoId !== produtoId))
  }

  function alterarQuantidade(produtoId: number, qtd: number) {
    const produto = produtos.find(p => p.id === produtoId)
    if (!produto) return
    if (qtd <= 0) return removerProduto(produtoId)
    if (qtd > produto.estoqueAtual) return
    setCarrinho(prev => prev.map(i => i.produtoId === produtoId ? { ...i, quantidade: qtd } : i))
  }

  async function finalizarVenda() {
    setLoading(true)
    setError('')
    try {
      const response = await registrarVenda({
        clienteId: clientePadrao ? undefined : clienteSelecionado?.id,
        itens: carrinho.map(i => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
        formaPagamento: forma,
        parcelas,
      })
      setVendaConcluidaId(response.id)
      setAlertas(response.alertas)
      setStep(3)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao registrar venda.')
    } finally {
      setLoading(false)
    }
  }

  // ── Venda concluída ──────────────────────────────────────────────────────
  if (vendaConcluidaId) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="card">
          <CheckCircle className="mx-auto text-green-500 mb-4" size={56} />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Venda #{vendaConcluidaId} registrada!</h2>
          <p className="text-gray-500 mb-6">Pagamento confirmado e estoque atualizado.</p>
          {alertas.length > 0 && <AlertBanner alertas={alertas} />}
          <div className="flex gap-3 justify-center mt-4">
            <button className="btn-primary" onClick={() => { setStep(1); setCarrinho([]); setClienteSelecionado(null); setClientePadrao(false); setVendaConcluidaId(null); setAlertas([]) }}>
              Nova Venda
            </button>
            <button className="btn-secondary" onClick={() => navigate('/vendas')}>
              Ver Histórico
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Nova Venda</h1>

      {/* Stepper */}
      <div className="flex items-center gap-4 mb-8">
        {[
          { n: 1, label: 'Cliente' },
          { n: 2, label: 'Itens' },
          { n: 3, label: 'Pagamento' },
        ].map(({ n, label }) => (
          <div key={n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= n ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>{n}</div>
            <span className={`text-sm ${step >= n ? 'text-blue-700 font-medium' : 'text-gray-400'}`}>{label}</span>
            {n < 3 && <div className={`flex-1 h-px w-8 ${step > n ? 'bg-blue-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
          {error}
        </div>
      )}

      {/* ── Passo 1: Identificar cliente ── */}
      {step === 1 && (
        <div className="card max-w-xl">
          <h2 className="font-semibold text-gray-700 mb-4">Identificar Cliente</h2>

          <label className="flex items-center gap-2 mb-4 cursor-pointer">
            <input type="checkbox" checked={clientePadrao} onChange={e => { setClientePadrao(e.target.checked); setClienteSelecionado(null) }} className="rounded" />
            <span className="text-sm text-gray-700">Consumidor não identificado</span>
          </label>

          {!clientePadrao && (
            <>
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar cliente por nome ou CPF..."
                  value={buscaCliente}
                  onChange={e => setBuscaCliente(e.target.value)}
                  className="input-field pl-9"
                />
              </div>
              <div className="border rounded-lg divide-y max-h-48 overflow-y-auto">
                {clientesFiltrados.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setClienteSelecionado(c)}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors ${clienteSelecionado?.id === c.id ? 'bg-blue-50 font-medium text-blue-700' : 'text-gray-700'}`}
                  >
                    {c.nome} {c.cpf && <span className="text-gray-400">— {c.cpf}</span>}
                  </button>
                ))}
                {clientesFiltrados.length === 0 && (
                  <p className="text-center text-gray-400 py-4 text-sm">Nenhum cliente encontrado</p>
                )}
              </div>
            </>
          )}

          <button
            className="btn-primary w-full mt-4"
            disabled={!clientePadrao && !clienteSelecionado}
            onClick={() => setStep(2)}
          >
            Continuar
          </button>
        </div>
      )}

      {/* ── Passo 2: Adicionar itens ── */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Busca de produtos */}
          <div className="card">
            <h2 className="font-semibold text-gray-700 mb-3">Buscar Produtos</h2>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Buscar produto..."
                value={buscaProduto}
                onChange={e => setBuscaProduto(e.target.value)}
                className="input-field pl-9"
              />
            </div>
            <div className="border rounded-lg divide-y max-h-80 overflow-y-auto">
              {produtosFiltrados.map(p => (
                <div key={p.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.nome}</p>
                    <p className="text-xs text-gray-500">R$ {p.precoVenda.toFixed(2)} · Estoque: {p.estoqueAtual}</p>
                  </div>
                  <button
                    onClick={() => adicionarProduto(p)}
                    disabled={p.estoqueAtual === 0}
                    className="p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Carrinho */}
          <div className="card">
            <h2 className="font-semibold text-gray-700 mb-3">Carrinho</h2>
            {carrinho.length === 0 ? (
              <p className="text-center text-gray-400 py-8 text-sm">Nenhum item adicionado</p>
            ) : (
              <div className="space-y-3 mb-4">
                {carrinho.map(item => {
                  const p = produtos.find(pr => pr.id === item.produtoId)
                  return (
                    <div key={item.produtoId} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.nome}</p>
                        <p className="text-xs text-gray-500">R$ {item.precoUnitario.toFixed(2)} × {item.quantidade}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={p?.estoqueAtual}
                          value={item.quantidade}
                          onChange={e => alterarQuantidade(item.produtoId, Number(e.target.value))}
                          className="w-16 input-field text-center py-1 text-sm"
                        />
                        <button onClick={() => removerProduto(item.produtoId)} className="text-red-400 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="border-t pt-3 flex items-center justify-between">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-lg font-bold text-blue-700">R$ {totalCarrinho.toFixed(2)}</span>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-secondary flex-1" onClick={() => setStep(1)}>Voltar</button>
              <button className="btn-primary flex-1" disabled={carrinho.length === 0} onClick={() => setStep(3 as Step)}>
                Ir para Pagamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Passo 3: Forma de pagamento ── */}
      {step === (3 as Step) && !vendaConcluidaId && (
        <div className="card max-w-md">
          <h2 className="font-semibold text-gray-700 mb-4">Confirmar Pagamento</h2>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Cliente:</span>
              <span className="font-medium">{clientePadrao ? 'Consumidor não identificado' : clienteSelecionado?.nome}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Itens:</span>
              <span className="font-medium">{carrinho.length}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900">
              <span>Total:</span>
              <span className="text-blue-700">R$ {totalCarrinho.toFixed(2)}</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Forma de Pagamento</label>
            <div className="grid grid-cols-2 gap-2">
              {FORMAS.map(f => (
                <button
                  key={f.value}
                  onClick={() => { setForma(f.value); if (f.value !== 'CARTAO_CREDITO') setParcelas(1) }}
                  className={`py-2.5 px-3 text-sm rounded-lg border-2 font-medium transition-all ${
                    forma === f.value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {forma === 'CARTAO_CREDITO' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Parcelas</label>
              <select
                value={parcelas}
                onChange={e => setParcelas(Number(e.target.value))}
                className="input-field"
              >
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                  <option key={n} value={n}>{n}x de R$ {(totalCarrinho / n).toFixed(2)}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(2)}>Voltar</button>
            <button className="btn-primary flex-1" onClick={finalizarVenda} disabled={loading}>
              {loading ? 'Processando...' : 'Confirmar Venda'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
