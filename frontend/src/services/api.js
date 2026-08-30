/**
 * CivicAI Centralized Frontend API Client Service
 * Enhanced with 15s in-memory TTL caching and AbortSignal support
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// In-Memory Short-Lived TTL Cache (15 Seconds)
const CACHE_TTL_MS = 15000;
const apiCache = new Map();

function getCachedData(key) {
  const cached = apiCache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    apiCache.delete(key);
    return null;
  }
  return cached.data;
}

function setCachedData(key, data) {
  apiCache.set(key, { data, timestamp: Date.now() });
}

export function invalidateApiCache(pattern = null) {
  if (!pattern) {
    apiCache.clear();
  } else {
    for (const key of apiCache.keys()) {
      if (key.includes(pattern)) {
        apiCache.delete(key);
      }
    }
  }
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('civic_ai_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const extractSignal = (opts) => {
  if (!opts) return undefined;
  if (opts instanceof AbortSignal) return opts;
  if (opts.signal instanceof AbortSignal) return opts.signal;
  return undefined;
};

export const api = {
  // Auth APIs
  async register(name, email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Registration failed');
    if (data.data?.token) {
      localStorage.setItem('civic_ai_token', data.data.token);
      localStorage.setItem('civic_ai_user', JSON.stringify(data.data.user));
    }
    return data.data;
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Login failed');
    if (data.data?.token) {
      localStorage.setItem('civic_ai_token', data.data.token);
      localStorage.setItem('civic_ai_user', JSON.stringify(data.data.user));
    }
    return data.data;
  },

  async getMe(options = {}) {
    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch user profile');
    return data.data?.user || data.data;
  },

  // Complaint APIs (Citizen)
  async createComplaint(payload) {
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to submit complaint');
    invalidateApiCache('complaints');
    return data.data;
  },

  async getComplaints(options = {}) {
    const cacheKey = 'GET_/complaints';
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaints');
    setCachedData(cacheKey, data.data);
    return data.data;
  },

  async getComplaintById(id, options = {}) {
    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaint details');
    return data.data;
  },

  // Authority APIs
  async getAssignedComplaints(options = {}) {
    const cacheKey = 'GET_/complaints/assigned';
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/complaints/assigned`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch assigned complaints');
    setCachedData(cacheKey, data.data);
    return data.data;
  },

  async acceptComplaint(id) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/accept`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to accept complaint');
    invalidateApiCache('complaints');
    return data.data;
  },

  async resolveComplaint(id, resolution) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/resolve`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ resolution })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to resolve complaint');
    invalidateApiCache('complaints');
    return data.data;
  },

  // Admin APIs
  async getAdminDashboard(options = {}) {
    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin dashboard analytics');
    return data.data;
  },

  async getAdminComplaints(query = '', options = {}) {
    const signal = extractSignal(options);
    const res = await fetch(`${API_BASE_URL}/admin/complaints${query}`, {
      headers: getAuthHeaders(),
      signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin complaints');
    return data.data;
  }
};
