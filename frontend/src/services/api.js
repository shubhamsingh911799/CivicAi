/**
 * CivicAI Centralized Frontend API Client Service
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('civic_ai_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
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

  async getMe() {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders()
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
    return data.data;
  },

  async getComplaints() {
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaints');
    return data.data;
  },

  async getComplaintById(id) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch complaint details');
    return data.data;
  },

  // Authority APIs
  async getAssignedComplaints() {
    const res = await fetch(`${API_BASE_URL}/complaints/assigned`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch assigned complaints');
    return data.data;
  },

  async acceptComplaint(id) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/accept`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to accept complaint');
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
    return data.data;
  },

  // Admin APIs
  async getAdminDashboard() {
    const res = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin dashboard analytics');
    return data.data;
  },

  async getAdminComplaints(query = '') {
    const res = await fetch(`${API_BASE_URL}/admin/complaints${query}`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch admin complaints');
    return data.data;
  }
};
