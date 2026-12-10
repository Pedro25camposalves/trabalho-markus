import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor: adicionar JWT no header de cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('girosmart_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor: tratar 401 → redirecionar para login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('girosmart_token')
      localStorage.removeItem('girosmart_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
