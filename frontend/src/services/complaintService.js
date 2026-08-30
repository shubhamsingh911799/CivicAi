/**
 * CivicAI Centralized Shared Complaint Service & Single Source of Truth
 */

import { api } from './api';

// Shared fallback report dataset if backend API is unreachable or empty
export const SHARED_DEFAULT_REPORTS = [
  {
    id: 'CIV6421',
    complaintId: 'CIV6421',
    category: 'Pothole',
    title: 'Pothole on Main Road',
    description: 'road of my area is too much damaged',
    location: {
      latitude: 26.266656,
      longitude: 78.216141,
      address: 'Sector 12 Main Corridor, Gwalior'
    },
    latitude: 26.266656,
    longitude: 78.216141,
    status: 'submitted',
    priority: 'high',
    assignedDepartment: 'Roads & Public Works Department',
    createdAt: '2026-08-30T12:00:00.000Z'
  }
];

export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getReportMarkerColor(category, priority, status) {
  if (status === 'duplicate') return '#64748b'; // Muted Gray for duplicates
  const cat = (category || '').toLowerCase();
  if (cat.includes('road') || cat.includes('pothole')) return '#f97316'; // Orange
  if (cat.includes('sanitation') || cat.includes('garbage') || cat.includes('waste')) return '#10b981'; // Green
  if (cat.includes('light') || cat.includes('electrical') || cat.includes('street')) return '#0284c7'; // Blue
  if (cat.includes('drain') || cat.includes('water')) return '#ef4444'; // Red
  if ((priority || '').toLowerCase() === 'high') return '#f97316';
  return '#0d9488';
}

export function normalizeReport(c) {
  const id = c.complaintId || c.id || `CIV${Math.floor(1000 + Math.random() * 9000)}`;
  const lat = c.location?.latitude ?? c.latitude ?? 26.266656;
  const lng = c.location?.longitude ?? c.longitude ?? 78.216141;
  const category = c.category || c.title || 'Pothole';
  const status = (c.status || 'submitted').toLowerCase();
  const priority = (c.priority || 'high').toUpperCase();
  const assignedDepartment = c.assignedDepartment || c.dept || 'Roads & Public Works Department';
  const address = c.location?.address || c.address || 'Sector 12 Corridor, Gwalior';

  let statusLabel = status.replace('_', ' ').toUpperCase();
  if (status === 'duplicate') {
    statusLabel = c.parentComplaintId
      ? `DUPLICATE (${c.parentComplaintId})`
      : 'DUPLICATE (MERGED)';
  }

  return {
    ...c,
    id,
    complaintId: id,
    title: c.title || `${category} on Main Road`,
    category,
    description: c.description || 'Civic issue report requiring municipal repair',
    status,
    statusLabel,
    priority,
    assignedDepartment,
    latitude: parseFloat(lat),
    longitude: parseFloat(lng),
    location: {
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      address
    },
    color: getReportMarkerColor(category, priority, status),
    reportedDate: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '2026-08-30'
  };
}

/**
 * Deduplicates reports based on spatial proximity (Haversine < 150m) & category matching.
 */
export function processDuplicates(rawReports = []) {
  if (!Array.isArray(rawReports) || rawReports.length <= 1) {
    return rawReports.map(normalizeReport);
  }

  const sorted = [...rawReports].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  const processed = [];

  for (let i = 0; i < sorted.length; i++) {
    const current = { ...sorted[i] };
    const curLat = current.location?.latitude ?? current.latitude ?? 0;
    const curLng = current.location?.longitude ?? current.longitude ?? 0;
    const curCat = (current.category || '').toLowerCase().trim();

    let matchedPrimary = null;

    for (const primary of processed) {
      if (primary.status === 'duplicate') continue;

      const priLat = primary.location?.latitude ?? primary.latitude ?? 0;
      const priLng = primary.location?.longitude ?? primary.longitude ?? 0;
      const priCat = (primary.category || '').toLowerCase().trim();

      const dist = calculateHaversineDistance(curLat, curLng, priLat, priLng);
      const isSameCategory = curCat === priCat ||
        (curCat.includes('pothole') && priCat.includes('pothole')) ||
        (curCat.includes('road') && priCat.includes('road')) ||
        (curCat.includes('garbage') && priCat.includes('garbage'));

      if ((dist <= 150 && isSameCategory) || (curLat === priLat && curLng === priLng && curLat !== 0)) {
        matchedPrimary = primary;
        break;
      }
    }

    if (matchedPrimary) {
      current.status = 'duplicate';
      current.parentComplaintId = matchedPrimary.complaintId || matchedPrimary.id;
      matchedPrimary.duplicateCount = (matchedPrimary.duplicateCount || 0) + 1;
    }

    processed.push(current);
  }

  return processed.map(normalizeReport);
}

/**
 * Single Source of Truth for fetching complaints across all components
 */
export async function getSharedComplaints(options = {}) {
  try {
    const rawData = await api.getComplaints(options);
    if (rawData && Array.isArray(rawData) && rawData.length > 0) {
      return processDuplicates(rawData);
    }
  } catch (err) {
    if (err.name === 'AbortError' || err.message?.includes('aborted')) {
      throw err;
    }
    console.warn('Backend API connection warning, using shared fallback dataset:', err.message);
  }
  return processDuplicates(SHARED_DEFAULT_REPORTS);
}
