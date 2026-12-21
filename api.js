const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

function getToken() {
  return localStorage.getItem('twiggy_token') || ''
}

export function setToken(token) {
  if (token) localStorage.setItem('twiggy_token', token)
  else localStorage.removeItem('twiggy_token')
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json() : await res.text()

  if (!res.ok) {
    const detail = data?.detail
    const message =
      typeof detail === 'string'
        ? detail
        : detail?.message || data?.message || `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    err.code = detail?.code
    throw err
  }
  return data
}

export const api = {
  baseUrl: API_BASE,
  health: () => request('/api/health'),

  // Auth & Profile
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  createEvalToken: (payload) => request('/api/eval/token', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  getUsuals: () => request('/api/auth/usuals'),

  // Restaurants
  searchRestaurants: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const query = qs.toString()
    return request(`/api/restaurants${query ? `?${query}` : ''}`)
  },
  getMenu: (restaurantId) => request(`/api/restaurants/${encodeURIComponent(restaurantId)}/menu`),

  // Cart
  getCart: () => request('/api/cart'),
  addToCart: (dishId, quantity = 1, notes = null) =>
    request('/api/cart/items', { method: 'POST', body: JSON.stringify({ dish_id: dishId, quantity, notes }) }),
  updateCartItem: (dishId, quantity) =>
    request(`/api/cart/items/${encodeURIComponent(dishId)}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeCartItem: (dishId) =>
    request(`/api/cart/items/${encodeURIComponent(dishId)}`, { method: 'DELETE' }),
  clearCart: () => request('/api/cart', { method: 'DELETE' }),

  // Orders
  previewOrder: () => request('/api/orders/preview', { method: 'POST' }),
  placeOrder: (confirmationId, deliveryAddress = null, highValueConfirmed = false) =>
    request('/api/orders/place', {
      method: 'POST',
      body: JSON.stringify({
        confirmation_id: confirmationId,
        delivery_address: deliveryAddress,
        high_value_confirmed: highValueConfirmed,
      }),
    }),
  listOrders: () => request('/api/orders'),
  trackOrder: (orderId) => request(`/api/orders/track${orderId ? `?order_id=${encodeURIComponent(orderId)}` : ''}`),
  cancelOrder: (orderId, reason = 'Cancelled by user') =>
    request(`/api/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),

  // Chat (non-stream + SSE stream)
  chat: (message, history = []) =>
    request('/api/chat', { method: 'POST', body: JSON.stringify({ message, history }) }),

  async chatStream(message, history = [], { onTool, onReply, onDone } = {}) {
    const token = getToken()
    const res = await fetch(`${API_BASE}/api/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, history, stream: true }),
    })
    if (!res.ok) {
      throw new Error(`Stream request failed (${res.status})`)
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const blocks = buffer.split('\n\n')
      buffer = blocks.pop() || ''

      for (const block of blocks) {
        const lines = block.split('\n')
        let eventType = 'message'
        let dataLine = ''
        for (const line of lines) {
          if (line.startsWith('event:')) eventType = line.slice(6).trim()
          if (line.startsWith('data:')) dataLine += line.slice(5).trim()
        }
        if (!dataLine) continue
        const parsed = JSON.parse(dataLine)
        if (eventType === 'tool' && onTool) onTool(parsed)
        if (eventType === 'reply' && onReply) onReply(parsed)
        if (eventType === 'done' && onDone) onDone(parsed)
      }
    }
  },
}
