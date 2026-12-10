// ── Enums ───────────────────────────────────────────────────────────────────
export type FormaPagamento = 'DINHEIRO' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'PIX'
export type StatusPedido = 'ABERTO' | 'ENVIADO' | 'RECEBIDO' | 'CANCELADO'
export type Role = 'FUNCIONARIO' | 'GERENTE'

// ── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginRequest { login: string; senha: string }
export interface LoginResponse {
  token: string; tipo: string; id: number
  nome: string; login: string; role: Role
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardResponse {
  vendasHoje: number
  totalHoje: number
  produtosComEstoqueBaixo: number
  lotesProximosVencimento: number
  alertas: string[]
}

// ── Funcionario ───────────────────────────────────────────────────────────────
export interface FuncionarioResponse {
  id: number; nome: string; login: string
  role: Role; nivelAcesso?: string; ativo: boolean
}
export interface FuncionarioRequest {
  nome: string; login: string; senha: string
  dtype?: string; nivelAcesso?: string
}

// ── Cliente ───────────────────────────────────────────────────────────────────
export interface ClienteResponse {
  id: number; nome: string; cpf?: string; telefone?: string; ativo: boolean
}
export interface ClienteRequest { nome: string; cpf?: string; telefone?: string }

// ── Categoria ────────────────────────────────────────────────────────────────
export interface CategoriaResponse { id: number; nome: string }
export interface CategoriaRequest { nome: string }

// ── Produto ───────────────────────────────────────────────────────────────────
export interface ProdutoResponse {
  id: number; nome: string; descricao?: string
  precoVenda: number; estoqueMinimo: number; estoqueAtual: number
  categoriaId: number; categoriaNome: string; ativo: boolean
}
export interface ProdutoRequest {
  nome: string; descricao?: string; precoVenda: number
  estoqueMinimo: number; categoriaId: number
  quantidadeInicial: number; dataValidade?: string
}

// ── Lote / Estoque ────────────────────────────────────────────────────────────
export interface LoteResponse {
  id: number; produtoId: number; produtoNome: string
  quantidade: number; dataValidade?: string; dataEntrada: string
  estoqueBaixo: boolean; proximoVencimento: boolean
}

// ── Venda ─────────────────────────────────────────────────────────────────────
export interface ItemVendaRequest { produtoId: number; quantidade: number }
export interface VendaRequest {
  clienteId?: number; itens: ItemVendaRequest[]
  formaPagamento: FormaPagamento; parcelas: number
}
export interface ItemVendaResponse {
  id: number; produtoId: number; produtoNome: string
  quantidade: number; precoUnitario: number; subtotal: number
}
export interface VendaResponse {
  id: number; dataHora: string; valorTotal: number; valorParcela: number
  formaPagamento: FormaPagamento; parcelas: number
  funcionarioId: number; funcionarioNome: string
  clienteId: number; clienteNome: string
  status: string; itens: ItemVendaResponse[]; alertas: string[]
}

// ── Fornecedor ────────────────────────────────────────────────────────────────
export interface FornecedorResponse {
  id: number; nome: string; cnpj?: string; telefone?: string; email?: string; ativo: boolean
}
export interface FornecedorRequest { nome: string; cnpj?: string; telefone?: string; email?: string }

// ── NF-e ──────────────────────────────────────────────────────────────────────
export interface NfeResponse {
  id: number; numero: string; chaveAcesso: string
  dataEmissao: string; statusValidacaoSefaz: boolean
  fornecedorId: number; fornecedorNome: string
}
export interface NfeRequest {
  numero: string; chaveAcesso: string; dataEmissao: string
  fornecedorId: number; produtoId?: number; quantidade?: number; dataValidade?: string
}

// ── Pedido ────────────────────────────────────────────────────────────────────
export interface PedidoResponse {
  id: number; dataPedido: string; status: StatusPedido
  observacao?: string; fornecedorId: number; fornecedorNome: string; produtos: string[]
}
export interface PedidoRequest { fornecedorId: number; produtoIds: number[]; observacao?: string }

// ── API Error ─────────────────────────────────────────────────────────────────
export interface ApiError { timestamp: string; status: number; error: string; message: string }
