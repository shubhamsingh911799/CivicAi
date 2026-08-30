/**
 * CivicAI Centralized Notification Service & Local Persistence
 */

const NOTIFICATIONS_STORAGE_KEY = 'civic_ai_notifications';

/**
 * Fetch all notifications from local storage
 */
export function getStoredNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error loading notifications:', err);
  }
  return [];
}

/**
 * Save notifications list to local storage
 */
export function saveNotifications(list) {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Error saving notifications:', err);
  }
}

/**
 * Add a new notification
 */
export function addNotification({ title, desc, type = 'status', reportId = null }) {
  const current = getStoredNotifications();
  const newNotif = {
    id: `NOTIF_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title,
    desc,
    type, // 'status' | 'ai' | 'success'
    time: 'Just now',
    createdAt: new Date().toISOString(),
    read: false,
    reportId
  };

  const updated = [newNotif, ...current];
  saveNotifications(updated);
  return updated;
}

/**
 * Mark all notifications as read
 */
export function markAllNotificationsRead() {
  const current = getStoredNotifications();
  const updated = current.map(n => ({ ...n, read: true }));
  saveNotifications(updated);
  return updated;
}

/**
 * Calculate count of unread notifications
 */
export function getUnreadCount() {
  const current = getStoredNotifications();
  return current.filter(n => !n.read).length;
}

/**
 * Sync real notifications dynamically from complaints list
 */
export function syncNotificationsFromComplaints(complaints = []) {
  if (!Array.isArray(complaints) || complaints.length === 0) {
    return getStoredNotifications();
  }

  let stored = getStoredNotifications();
  let updated = [...stored];
  let changed = false;

  complaints.forEach((c) => {
    const id = c.complaintId || c.id;
    const cat = c.category || c.title || 'Civic Issue';
    const dept = c.assignedDepartment || c.dept || 'Roads & Public Works Department';
    const status = (c.status || 'submitted').toLowerCase();

    // Check if notification already exists for this report creation
    const existsSubmitNotif = updated.some(n => n.reportId === id && n.title.includes('Submitted'));
    if (!existsSubmitNotif) {
      updated.unshift({
        id: `NOTIF_SUBMIT_${id}`,
        title: 'Report Submitted Successfully',
        desc: `Your report ${id} (${cat}) has been submitted and registered in Sector 12.`,
        type: 'status',
        time: c.reportedDate || 'Recently',
        createdAt: c.createdAt || new Date().toISOString(),
        read: true,
        reportId: id
      });
      changed = true;
    }

    // Check if AI routing notification exists
    const existsAiNotif = updated.some(n => n.reportId === id && n.type === 'ai');
    if (!existsAiNotif) {
      updated.unshift({
        id: `NOTIF_AI_${id}`,
        title: 'AI Smart Routing & Department Assigned',
        desc: `CivicAI AI Engine analyzed ${id} and automatically assigned it to ${dept} with ${c.priority || 'HIGH'} priority.`,
        type: 'ai',
        time: c.reportedDate || 'Recently',
        createdAt: c.createdAt || new Date().toISOString(),
        read: true,
        reportId: id
      });
      changed = true;
    }

    // Check if status is in_progress or resolved
    if (status === 'in_progress' || status === 'under_review') {
      const existsProgressNotif = updated.some(n => n.reportId === id && n.title.includes('In Progress'));
      if (!existsProgressNotif) {
        updated.unshift({
          id: `NOTIF_PROGRESS_${id}`,
          title: 'Report Status Updated to In Progress',
          desc: `Municipal ground crew from ${dept} accepted ${id} and dispatched rapid repair unit.`,
          type: 'status',
          time: 'Recently',
          createdAt: new Date().toISOString(),
          read: false,
          reportId: id
        });
        changed = true;
      }
    } else if (status === 'resolved') {
      const existsResolvedNotif = updated.some(n => n.reportId === id && n.title.includes('Resolved'));
      if (!existsResolvedNotif) {
        updated.unshift({
          id: `NOTIF_RESOLVED_${id}`,
          title: 'Complaint Resolution Confirmed',
          desc: `${dept} has completed repair work and verified fix for report ${id}.`,
          type: 'success',
          time: 'Recently',
          createdAt: new Date().toISOString(),
          read: false,
          reportId: id
        });
        changed = true;
      }
    }
  });

  if (changed) {
    saveNotifications(updated);
  }

  return updated;
}
