import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor — unwrap data
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.msg ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── Users ──────────────────────────────────────────────────
export const usersApi = {
  create: (data) => api.post('/users', data),
  getById: (id) => api.get(`/users/${id}`),
  getAll: (params) => api.get('/users', { params }),
  getOrders: (id, params) => api.get(`/users/${id}/orders`, { params }),
};

// ─── Restaurants ─────────────────────────────────────────────
export const restaurantsApi = {
  create: (data) => api.post('/restaurants', data),
  getAll: (params) => api.get('/restaurants', { params }),
  getById: (id) => api.get(`/restaurants/${id}`),
  getMenu: (id) => api.get(`/restaurants/${id}/menu`),
};

// ─── Menu Items ───────────────────────────────────────────────
export const menuApi = {
  create: (data) => api.post('/menu-items', data),
  getByRestaurant: (restaurantId) => api.get(`/menu-items/${restaurantId}`),
  update: (id, data) => api.patch(`/menu-items/${id}`, data),
};

// ─── Orders ───────────────────────────────────────────────────
export const ordersApi = {
  place: (data) => api.post('/orders', data),
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

// ─── Deliveries ───────────────────────────────────────────────
export const deliveriesApi = {
  getAll: (params) => api.get('/deliveries', { params }),
  getAgents: () => api.get('/deliveries/agents'),
  assign: (order_id) => api.post('/deliveries/assign', { order_id }),
  updateStatus: (id, status) => api.patch(`/deliveries/${id}/status`, { status }),
};

// ─── Payments ─────────────────────────────────────────────────
export const paymentsApi = {
  getAll: (params) => api.get('/payments', { params }),
  process: (order_id) => api.post('/payments', { order_id }),
  getByOrder: (order_id) => api.get(`/payments/${order_id}`),
};

export default api;
