import axios from 'axios';
import { io } from 'socket.io-client';

const API_BASE = '/api';

function isStaffRequest(url: string, method: string): boolean {
  const m = (method || 'get').toLowerCase();
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin') && !url.includes('/auth/customer')) {
    return true;
  }
  return (
    url.includes('/admin') ||
    url.includes('/users') ||
    url.includes('/accountant') ||
    url.includes('/receivables') ||
    url.includes('/expenses') ||
    url.includes('/audit') ||
    url.includes('/settings') ||
    url.includes('/upload') ||
    url.includes('/bead-adjustments') ||
    url.includes('/custody') ||
    url.includes('/pos') ||
    (url.includes('/orders') && !url.includes('/orders/checkout')) ||
    ((m === 'post' || m === 'put' || m === 'delete') &&
      (url.includes('/products') || url.includes('/categories') || url.includes('/materials') || url.includes('/countries') || url.includes('/banners')))
  );
}

// Automatically inject JWT bearer tokens for customer and staff requests
axios.interceptors.request.use((config) => {
  const staffToken = localStorage.getItem('haybat_staff_token');
  const customerToken = localStorage.getItem('haybat_customer_token');
  const legacyToken = localStorage.getItem('haybat_token');

  const url = config.url || '';
  const method = config.method || 'get';
  const isAdminOrMgmt = isStaffRequest(url, method);

  let token = customerToken;
  if (isAdminOrMgmt && staffToken) {
    token = staffToken;
  } else if (!token) {
    token = staffToken || legacyToken;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid sessions cleanly on 401 responses
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const method = error?.config?.method || 'get';
    if (status === 401 && !url.includes('/auth/')) {
      if (isStaffRequest(url, method) && typeof window !== 'undefined') {
        localStorage.removeItem('haybat_staff_token');
        localStorage.removeItem('haybat_staff_user');
        window.dispatchEvent(new CustomEvent('haybat:staff_session_expired'));
      }
    }
    return Promise.reject(error);
  }
);

export const socket = io({
  transports: ['websocket', 'polling'],
  autoConnect: true
});

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    if (socket.connected) {
      socket.disconnect();
    }
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted || !socket.connected) {
      socket.connect();
    }
  });
}

export const api = {
  // Auth
  login: async (username: string, password: string) => {
    const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
    return res.data;
  },
  customerRegister: async (data: { username: string; password: string; full_name: string; phone?: string; email?: string }) => {
    const res = await axios.post(`${API_BASE}/auth/customer/register`, data);
    return res.data;
  },
  customerLogin: async (identifier: string, password: string) => {
    const res = await axios.post(`${API_BASE}/auth/customer/login`, { identifier, password });
    return res.data;
  },
  adminLogin: async (username: string, password: string) => {
    const res = await axios.post(`${API_BASE}/auth/admin/login`, { username, password });
    return res.data;
  },
  getCustomerOrders: async (params: { phone?: string; email?: string }) => {
    const res = await axios.get(`${API_BASE}/customer/my-orders`, { params });
    return res.data;
  },
  checkoutOnline: async (data: any) => {
    const res = await axios.post(`${API_BASE}/orders/checkout`, data);
    return res.data;
  },

  // B2B Wholesale Authentication & Portal
  b2bRegister: async (data: {
    company_name: string;
    commercial_register: string;
    tax_id?: string;
    full_name: string;
    email: string;
    phone: string;
    password: string;
    website_hp?: string;
  }) => {
    const res = await axios.post(`${API_BASE}/auth/b2b/register`, data);
    return res.data;
  },
  getB2BProducts: async (params?: { search?: string; category?: string | number }) => {
    const res = await axios.get(`${API_BASE}/b2b/products`, { params });
    return res.data;
  },
  b2bCheckout: async (data: {
    items: { product_id: number | string; quantity: number }[];
    company_name: string;
    commercial_register: string;
    tax_id?: string;
    contact_name: string;
    phone: string;
    email?: string;
    shipping_address?: string;
    city?: string;
    payment_method: 'BANK_TRANSFER' | 'CHEQUE' | 'CREDIT_TERMS';
    notes?: string;
  }) => {
    const res = await axios.post(`${API_BASE}/b2b/checkout`, data);
    return res.data;
  },
  getB2BMerchants: async () => {
    const res = await axios.get(`${API_BASE}/admin/b2b/merchants`);
    return res.data;
  },
  approveB2BMerchant: async (id: number | string, actor_name?: string) => {
    const res = await axios.post(`${API_BASE}/admin/b2b/approve/${id}`, { actor_name });
    return res.data;
  },
  rejectB2BMerchant: async (id: number | string, actor_name?: string) => {
    const res = await axios.post(`${API_BASE}/admin/b2b/reject/${id}`, { actor_name });
    return res.data;
  },

  // Products
  getProducts: async (params?: Record<string, any>) => {
    const res = await axios.get(`${API_BASE}/products`, {
      params: { ...(params || {}), _t: Date.now(), _rand: Math.random().toString(36).substring(7) },
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' }
    });
    return res.data;
  },
  getProduct: async (id: string | number) => {
    const res = await axios.get(`${API_BASE}/products/${id}`, {
      params: { _t: Date.now(), _rand: Math.random().toString(36).substring(7) },
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' }
    });
    return res.data;
  },
  createProduct: async (data: any) => {
    const res = await axios.post(`${API_BASE}/products`, data);
    return res.data;
  },
  updateProduct: async (id: number, data: any) => {
    const res = await axios.put(`${API_BASE}/products/${id}`, data);
    return res.data;
  },
  deleteProduct: async (id: number, actor_name?: string) => {
    const res = await axios.delete(`${API_BASE}/products/${id}`, { params: { actor_name } });
    return res.data;
  },
  reserveProduct: async (id: number, cart_id?: string, minutes?: number) => {
    const res = await axios.post(`${API_BASE}/products/${id}/reserve`, { cart_id, minutes });
    return res.data;
  },
  unreserveProduct: async (id: number) => {
    const res = await axios.post(`${API_BASE}/products/${id}/unreserve`);
    return res.data;
  },
  uploadImage: async (dataUrl: string, filename?: string): Promise<{ success: boolean; url: string; size: number; filename: string }> => {
    const res = await axios.post(`${API_BASE}/upload`, { dataUrl, filename });
    return res.data;
  },

  // Categories & Materials
  getCategories: async () => {
    const res = await axios.get(`${API_BASE}/categories`);
    return res.data;
  },
  createCategory: async (data: { name_ar: string; name_en?: string; slug?: string; sort_order?: number }) => {
    const res = await axios.post(`${API_BASE}/categories`, data);
    return res.data;
  },
  updateCategory: async (id: number, data: { name_ar: string; name_en?: string; slug?: string; sort_order?: number }) => {
    const res = await axios.put(`${API_BASE}/categories/${id}`, data);
    return res.data;
  },
  deleteCategory: async (id: number) => {
    const res = await axios.delete(`${API_BASE}/categories/${id}`);
    return res.data;
  },
  getMaterials: async () => {
    const res = await axios.get(`${API_BASE}/materials`);
    return res.data;
  },

  // Countries & Destinations
  getCountries: async (all?: boolean) => {
    const res = await axios.get(`${API_BASE}/countries`, { params: { all: all ? 1 : undefined } });
    return res.data;
  },
  createCountry: async (data: { name_ar: string; name_en?: string; code?: string; phone_code?: string; currency?: string; sort_order?: number; actor_name?: string }) => {
    const res = await axios.post(`${API_BASE}/countries`, data);
    return res.data;
  },
  updateCountry: async (id: number, data: Partial<{ name_ar: string; name_en: string; code: string; phone_code: string; currency: string; sort_order: number; is_active: number }>) => {
    const res = await axios.put(`${API_BASE}/countries/${id}`, data);
    return res.data;
  },
  deleteCountry: async (id: number) => {
    const res = await axios.delete(`${API_BASE}/countries/${id}`);
    return res.data;
  },

  // Quick Sale POS
  quickSale: async (data: any) => {
    const res = await axios.post(`${API_BASE}/quick-sale`, data);
    return res.data;
  },

  // Custody
  getCustody: async (productId: number) => {
    const res = await axios.get(`${API_BASE}/products/${productId}/custody`);
    return res.data;
  },
  assignCustody: async (productId: number, data: any) => {
    const res = await axios.post(`${API_BASE}/products/${productId}/custody`, data);
    return res.data;
  },

  // Bead Adjustment Workshop
  getBeadAdjustments: async () => {
    const res = await axios.get(`${API_BASE}/bead-adjustments`);
    return res.data;
  },
  createBeadAdjustment: async (data: any) => {
    const res = await axios.post(`${API_BASE}/bead-adjustments`, data);
    return res.data;
  },
  updateBeadStatus: async (id: number, status: string, actor_name?: string) => {
    const res = await axios.patch(`${API_BASE}/bead-adjustments/${id}/status`, { status, actor_name });
    return res.data;
  },

  // Orders
  getOrders: async (params?: Record<string, any>) => {
    const res = await axios.get(`${API_BASE}/orders`, { params });
    return res.data;
  },
  getOrder: async (id: string | number) => {
    const res = await axios.get(`${API_BASE}/orders/${id}`);
    return res.data;
  },

  // Smart Accountant & Receivables
  getAccountantReport: async (period: string, start?: string, end?: string) => {
    const res = await axios.get(`${API_BASE}/accountant/report`, { params: { period, start, end } });
    return res.data;
  },
  getReceivables: async () => {
    const res = await axios.get(`${API_BASE}/receivables`);
    return res.data;
  },
  payReceivable: async (orderId: number, data: any) => {
    const res = await axios.post(`${API_BASE}/receivables/${orderId}/payment`, data);
    return res.data;
  },

  // Expenses
  getExpenses: async () => {
    const res = await axios.get(`${API_BASE}/expenses`);
    return res.data;
  },
  createExpense: async (data: any) => {
    const res = await axios.post(`${API_BASE}/expenses`, data);
    return res.data;
  },
  voidExpense: async (id: number, reason: string, actor_name?: string) => {
    const res = await axios.post(`${API_BASE}/expenses/${id}/void`, { reason, actor_name });
    return res.data;
  },

  // Ambassadors
  getAmbassadors: async () => {
    const res = await axios.get(`${API_BASE}/ambassadors`);
    return res.data;
  },
  createAmbassador: async (data: any) => {
    const res = await axios.post(`${API_BASE}/ambassadors`, data);
    return res.data;
  },

  // Settings & License
  getSettings: async () => {
    const res = await axios.get(`${API_BASE}/settings`);
    return res.data;
  },
  updateSettings: async (data: any) => {
    const res = await axios.put(`${API_BASE}/settings`, data);
    return res.data;
  },
  getBanners: async (all?: boolean) => {
    const res = await axios.get(`${API_BASE}/banners`, { params: { all: all ? 'true' : undefined } });
    return res.data;
  },
  createBanner: async (data: any) => {
    const res = await axios.post(`${API_BASE}/banners`, data);
    return res.data;
  },
  updateBanner: async (id: number, data: any) => {
    const res = await axios.put(`${API_BASE}/banners/${id}`, data);
    return res.data;
  },
  deleteBanner: async (id: number) => {
    const res = await axios.delete(`${API_BASE}/banners/${id}`);
    return res.data;
  },
  getLicenseStatus: async () => {
    const res = await axios.get(`${API_BASE}/license/status`);
    return res.data;
  },
  activateLicense: async (key: string) => {
    const res = await axios.post(`${API_BASE}/license/activate`, { key });
    return res.data;
  },

  // Users & Permissions Management
  getUsers: async (params?: { role?: string; include_customers?: boolean }) => {
    const res = await axios.get(`${API_BASE}/users`, { params });
    return res.data;
  },
  createUser: async (data: any) => {
    const res = await axios.post(`${API_BASE}/users`, data);
    return res.data;
  },
  updateUser: async (id: number, data: any) => {
    const res = await axios.put(`${API_BASE}/users/${id}`, data);
    return res.data;
  },
  deleteUser: async (id: number, actor_name?: string) => {
    const res = await axios.delete(`${API_BASE}/users/${id}`, { params: { actor_name } });
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async () => {
    const res = await axios.get(`${API_BASE}/audit`);
    return res.data;
  }
};
