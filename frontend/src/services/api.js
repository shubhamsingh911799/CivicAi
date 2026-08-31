/**
 * CivicAI Centralized Frontend API Client Service
 * Enhanced with 15s in-memory TTL caching, AbortSignal support, and network offline fallback
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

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

function isNetworkError(err) {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.name === 'TypeError' ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network error') ||
    msg.includes('load failed') ||
    msg.includes('connection refused')
  );
}

const DEMO_ACCOUNTS = {
  'citizen@civic.ai': {
    id: 'demo-citizen-1',
    name: 'Demo Citizen',
    email: 'citizen@civic.ai',
    role: 'citizen'
  },
  'roads.authority@civic.ai': {
    id: 'demo-roads-1',
    name: 'Roads Authority Officer',
    email: 'roads.authority@civic.ai',
    role: 'authority',
    department: 'Roads & Public Works Department'
  },
  'sanitation.authority@civic.ai': {
    id: 'demo-sanitation-1',
    name: 'Sanitation Authority Officer',
    email: 'sanitation.authority@civic.ai',
    role: 'authority',
    department: 'Solid Waste & Sanitation Department'
  },
  'admin@civic.ai': {
    id: 'demo-admin-1',
    name: 'System Administrator',
    email: 'admin@civic.ai',
    role: 'admin'
  }
};

function createFallbackUser(email, name = null) {
  const normEmail = (email || '').toLowerCase().trim();
  if (DEMO_ACCOUNTS[normEmail]) {
    return DEMO_ACCOUNTS[normEmail];
  }
  let role = 'citizen';
  let dept = undefined;
  if (normEmail.includes('admin')) {
    role = 'admin';
  } else if (normEmail.includes('authority') || normEmail.includes('roads')) {
    role = 'authority';
    dept = 'Roads & Public Works Department';
  } else if (normEmail.includes('sanitation')) {
    role = 'authority';
    dept = 'Solid Waste & Sanitation Department';
  }
  const displayName = name || (normEmail ? normEmail.split('@')[0] : 'Civic User');
  return {
    id: `demo-${Date.now()}`,
    name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
    email: normEmail || 'user@civic.ai',
    role,
    ...(dept ? { department: dept } : {})
  };
}

import { getDepartmentForCategory, matchesDepartment } from './complaintService';

const LOCAL_COMPLAINTS_KEY = 'civic_ai_local_complaints';

export function resetLocalComplaints() {
  try {
    localStorage.removeItem(LOCAL_COMPLAINTS_KEY);
    invalidateApiCache();
  } catch (err) {
    console.warn('Error resetting local complaints:', err);
  }
}

function getLocalComplaints() {
  try {
    const raw = localStorage.getItem(LOCAL_COMPLAINTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Error reading local complaints:', err);
  }
  return [];
}

function saveLocalComplaints(list) {
  try {
    localStorage.setItem(LOCAL_COMPLAINTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Error saving local complaints:', err);
  }
}


export const api = {
  // Auth APIs
  async register(name, email, password) {
    resetLocalComplaints();
    try {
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
    } catch (err) {
      if (isNetworkError(err)) {
        console.warn('[API Client] Backend unreachable. Registering demo mode user session.');
        const fallbackUser = createFallbackUser(email, name);
        const token = `demo-token-${Date.now()}`;
        const fallbackData = { token, user: fallbackUser };
        localStorage.setItem('civic_ai_token', token);
        localStorage.setItem('civic_ai_user', JSON.stringify(fallbackUser));
        return fallbackData;
      }
      throw err;
    }
  },

  async login(email, password) {
    resetLocalComplaints();
    try {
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
    } catch (err) {
      if (isNetworkError(err)) {
        console.warn('[API Client] Backend unreachable. Logging in with demo access role.');
        const fallbackUser = createFallbackUser(email);
        const token = `demo-token-${Date.now()}`;
        const fallbackData = { token, user: fallbackUser };
        localStorage.setItem('civic_ai_token', token);
        localStorage.setItem('civic_ai_user', JSON.stringify(fallbackUser));
        return fallbackData;
      }
      throw err;
    }
  },

  async getMe(options = {}) {
    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch user profile');
      return data.data?.user || data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const savedUser = localStorage.getItem('civic_ai_user');
        if (savedUser) {
          return JSON.parse(savedUser);
        }
      }
      throw err;
    }
  },

  // Complaint APIs (Citizen)
  async createComplaint(payload) {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to submit complaint');
      invalidateApiCache('complaints');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        console.warn('[API Client] Backend unreachable. Persisting complaint locally.');
        const current = getLocalComplaints();
        const newId = `CIV${Math.floor(1000 + Math.random() * 9000)}`;
        const assignedDept = payload.assignedDepartment || getDepartmentForCategory(payload.category, payload.title, payload.description);
        const newComplaint = {
          id: newId,
          complaintId: newId,
          title: payload.title || `${payload.category || 'Civic'} Issue`,
          category: payload.category || 'Pothole',
          description: payload.description || '',
          location: payload.location || { latitude: 26.266656, longitude: 78.216141, address: 'Sector 12 Corridor, Gwalior' },
          latitude: payload.location?.latitude || 26.266656,
          longitude: payload.location?.longitude || 78.216141,
          status: 'submitted',
          priority: payload.priority || 'HIGH',
          assignedDepartment: assignedDept,
          createdAt: new Date().toISOString()
        };
        const updated = [newComplaint, ...current];
        saveLocalComplaints(updated);
        invalidateApiCache('complaints');
        return newComplaint;
      }
      throw err;
    }
  },

  async getComplaints(options = {}) {
    const cacheKey = 'GET_/complaints';
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/complaints`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaints');
      setCachedData(cacheKey, data.data);
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const localData = getLocalComplaints();
        setCachedData(cacheKey, localData);
        return localData;
      }
      throw err;
    }
  },

  async getComplaintById(id, options = {}) {
    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/${id}`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaint details');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const list = getLocalComplaints();
        const found = list.find(c => c.id === id || c.complaintId === id);
        if (found) return found;
      }
      throw err;
    }
  },

  // Authority APIs
  async getAssignedComplaints(options = {}) {
    const savedUserRaw = typeof localStorage !== 'undefined' ? localStorage.getItem('civic_ai_user') : null;
    const savedUser = savedUserRaw ? JSON.parse(savedUserRaw) : null;
    const reqDept = options.department || savedUser?.department;

    const cacheKey = `GET_/complaints/assigned_${reqDept || 'all'}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/assigned`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch assigned complaints');
      const list = (data.data || []).filter(c => matchesDepartment(c, reqDept));
      setCachedData(cacheKey, list);
      return list;
    } catch (err) {
      if (isNetworkError(err)) {
        const list = getLocalComplaints().filter(c => matchesDepartment(c, reqDept));
        setCachedData(cacheKey, list);
        return list;
      }
      throw err;
    }
  },

  async acceptComplaint(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/${id}/accept`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to accept complaint');
      invalidateApiCache('complaints');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const list = getLocalComplaints();
        const updated = list.map(c => (c.id === id || c.complaintId === id) ? { ...c, status: 'in_progress' } : c);
        saveLocalComplaints(updated);
        invalidateApiCache('complaints');
        return updated.find(c => c.id === id || c.complaintId === id);
      }
      throw err;
    }
  },

  async resolveComplaint(id, resolution) {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/${id}/resolve`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ resolution })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to resolve complaint');
      invalidateApiCache('complaints');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const list = getLocalComplaints();
        const updated = list.map(c => (c.id === id || c.complaintId === id) ? { ...c, status: 'resolved', resolution } : c);
        saveLocalComplaints(updated);
        invalidateApiCache('complaints');
        return updated.find(c => c.id === id || c.complaintId === id);
      }
      throw err;
    }
  },

  // Admin APIs
  async getAdminDashboard(options = {}) {
    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/dashboard`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin dashboard analytics');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        const list = getLocalComplaints();
        return {
          totalComplaints: list.length,
          submittedCount: list.filter(c => c.status === 'submitted').length,
          inProgressCount: list.filter(c => c.status === 'in_progress').length,
          resolvedCount: list.filter(c => c.status === 'resolved').length,
          duplicateCount: list.filter(c => c.status === 'duplicate').length
        };
      }
      throw err;
    }
  },

  async getAdminComplaints(query = '', options = {}) {
    const signal = extractSignal(options);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/complaints${query}`, {
        headers: getAuthHeaders(),
        signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin complaints');
      return data.data;
    } catch (err) {
      if (isNetworkError(err)) {
        return getLocalComplaints();
      }
      throw err;
    }
  }
};
