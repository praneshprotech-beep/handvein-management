import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV ? '' : 'http://localhost:5000')
const allowedDomains = new Set([
  'http://localhost:5000',
  'http://127.0.0.1:5000',
])

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const url = new URL(config.url || '', config.baseURL || window.location.origin)
  const isSameOrigin = url.origin === window.location.origin
  if (!allowedDomains.has(url.origin) && !isSameOrigin) {
    return Promise.reject(new Error('API request blocked: domain is not whitelisted.'))
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : null)
      || (error.code === 'ERR_NETWORK' ? 'Unable to reach the Hand Vein API.' : null)
      || error.message
      || 'An unexpected API error occurred.'

    return Promise.reject(new Error(message))
  },
)

export const usersApi = {
  list: () => api.get('/api/users'),
  create: (user) => api.post('/api/users', user),
  update: (registrationId, updates) => api.put(`/api/users/${encodeURIComponent(registrationId)}`, updates),
  remove: (registrationId) => api.delete(`/api/users/${encodeURIComponent(registrationId)}`),
}
