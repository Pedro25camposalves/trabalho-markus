import api from './axios'

export const gerarRelatorioVendas = async (inicio: string, fim: string): Promise<void> => {
  const response = await api.get(`/relatorios/vendas?inicio=${inicio}&fim=${fim}`, {
    responseType: 'blob',
  })
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `relatorio-vendas-${inicio}-${fim}.pdf`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)
  window.URL.revokeObjectURL(url)
}
