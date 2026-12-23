const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export function getToken() {
  return localStorage.getItem('nimkat_admin_token') || '';
}
export function setToken(token) {
  if (token) localStorage.setItem('nimkat_admin_token', token);
  else localStorage.removeItem('nimkat_admin_token');
}
export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem('nimkat_admin_user') || 'null'); } catch { return null; }
}
export function setStoredUser(user) {
  if (user) localStorage.setItem('nimkat_admin_user', JSON.stringify(user));
  else localStorage.removeItem('nimkat_admin_user');
}
export function clearAuth() { setToken(''); setStoredUser(''); }

async function request(path, { method = 'GET', body, auth = true, headers = {}, formData = false } = {}) {
  const isForm = formData || (typeof FormData !== 'undefined' && body instanceof FormData);
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Accept': 'application/json',
      ...(!isForm && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {}),
      ...headers,
    },
    body: body !== undefined ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }

  if (!res.ok) {
    const err = new Error(data?.message || 'خطا در ارتباط با سرور');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  changePassword: (payload) => request('/auth/change-password', { method: 'POST', body: payload }),

  dashboard: (period = 'week') => request(`/admin/dashboard?period=${encodeURIComponent(period)}`),
  orders: () => request('/admin/orders'),
  deliverOrder: (id) => request(`/admin/orders/${id}/deliver`, { method: 'POST' }),
  payOrder: (id, body) => request(`/admin/orders/${id}/pay`, { method: 'POST', ...(body ? { body } : {}) }),
  cancelOrder: (id) => request(`/admin/orders/${id}/cancel`, { method: 'POST' }),

  categories: () => request('/categories', { auth: false }),
  createCategory: (payload) => request('/admin/categories', { method: 'POST', body: payload }),
  updateCategory: (id, payload) => request(`/admin/categories/${id}`, { method: 'PUT', body: payload }),
  deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
  reorderCategories: (ids) => request('/admin/categories/reorder', { method: 'POST', body: { ids } }),
  uploadCategoryImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/admin/categories/upload-image', { method: 'POST', body: fd });
  },

  adminMenuItems: (categoryId) => request(`/admin/menu-items${categoryId ? `?category_id=${categoryId}` : ''}`),
  createMenuItem: (payload) => request('/admin/menu-items', { method: 'POST', body: payload }),
  updateMenuItem: (id, payload) => request(`/admin/menu-items/${id}`, { method: 'PUT', body: payload }),
  deleteMenuItem: (id) => request(`/admin/menu-items/${id}`, { method: 'DELETE' }),
  reorderMenuItems: (category_id, ids) => request('/admin/menu-items/reorder', { method: 'POST', body: { category_id, ids } }),

  admins: () => request('/admin/admins'),
  createAdmin: (payload) => request('/admin/admins', { method: 'POST', body: payload }),
  updateAdmin: (id, payload) => request(`/admin/admins/${id}`, { method: 'PUT', body: payload }),
  deleteAdmin: (id) => request(`/admin/admins/${id}`, { method: 'DELETE' }),
};

export { API_BASE };
