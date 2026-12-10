import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_URL?.trim() || ''
const apiOrigin = API_BASE_URL ? new URL(API_BASE_URL).origin : null

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const url = new URL(config.url || '', config.baseURL || window.location.origin)
  const expectedOrigin = apiOrigin || window.location.origin
  if (url.origin !== expectedOrigin) {
    return Promise.reject(new Error('API request blocked: domain is not whitelisted.'))
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.status = error.response?.status
    const message = error.response?.data?.message
      || (error.response?.status === 502 ? 'The Hand Vein API is currently unavailable.' : null)
      || (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : null)
      || (error.code === 'ERR_NETWORK' ? 'Unable to reach the Hand Vein API.' : null)
      || (error.response?.status >= 500 ? 'The Hand Vein API is currently unavailable.' : null)
      || error.message
      || 'An unexpected API error occurred.'

    const apiError = new Error(message)
    apiError.status = error.response?.status
    return Promise.reject(apiError)
  },
)

export const authApi = {
  register: (account) => api.post('/api/auth/register', account),
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout', {}),
  me: () => api.get('/api/auth/me'),
}

export const usersApi = {
  list: () => api.get('/api/users'),
  create: (user) => api.post('/api/users', user),
  update: (registrationId, updates) => api.put(`/api/users/${encodeURIComponent(registrationId)}`, updates),
  setVerificationStatus: (registrationId, verificationStatus) => api.patch(
    `/api/users/${encodeURIComponent(registrationId)}/verification`,
    { verificationStatus },
  ),
  remove: (registrationId) => api.delete(`/api/users/${encodeURIComponent(registrationId)}`),
  activities: () => api.get('/api/users/activities'),
}

export const aiApi = {
  chat: (message) => api.post('/api/ai/chat', { message }, { timeout: 40000 }),
  summarizeTask: (taskId) => api.post(
    `/api/ai/tasks/${encodeURIComponent(taskId)}/summarize`,
    {},
    { timeout: 40000 },
  ),
}
