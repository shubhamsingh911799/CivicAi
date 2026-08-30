import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSharedComplaints } from '../services/complaintService';
import {
  getStoredNotifications,
  syncNotificationsFromComplaints,
  markAllNotificationsRead
} from '../services/notificationService';
import './NotificationsPage.css';

const NotificationsPage = () => {
  const [filter, setFilter] = useState('ALL');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (document.body.classList.contains('light-theme-active')) return false;
    document.body.classList.add('dark-theme-active');
    return true;
  });

  const [notificationsList, setNotificationsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function loadNotificationsData() {
      try {
        const complaints = await getSharedComplaints({ signal: controller.signal });
        const synced = syncNotificationsFromComplaints(complaints);
        setNotificationsList(synced);
      } catch (err) {
        if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
        console.warn('Could not sync notifications:', err);
        setNotificationsList(getStoredNotifications());
      } finally {
        setLoading(false);
      }
    }
    loadNotificationsData();
    return () => controller.abort();
  }, []);

  const toggleThemeMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.body.classList.remove('light-theme-active');
        document.body.classList.add('dark-theme-active');
      } else {
        document.body.classList.remove('dark-theme-active');
        document.body.classList.add('light-theme-active');
      }
      return next;
    });
  };

  const handleMarkAllAsRead = () => {
    const updated = markAllNotificationsRead();
    setNotificationsList(updated);
  };

  const filteredNotifications = notificationsList.filter(item => {
    if (filter === 'UNREAD') return !item.read;
    if (filter === 'AI') return item.type === 'ai';
    if (filter === 'RESOLVED') return item.type === 'success';
    return true;
  });

  const renderIconBadge = (type) => {
    if (type === 'ai') {
      return (
        <div className="notif-type-icon-badge ai" title="AI Engine Alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      );
    }
    if (type === 'success') {
      return (
        <div className="notif-type-icon-badge success" title="Resolution Confirmed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      );
    }
    return (
      <div className="notif-type-icon-badge status" title="Status Update">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      </div>
    );
  };

  return (
    <div className={`notifications-page-viewport ${isDarkMode ? 'dark-theme-active' : 'light-theme-active'}`}>
      {/* Background Matrix & Ambient Lighting */}
      <div className="notifications-bg-matrix" />
      <div className="notifications-ambient-teal" />
      <div className="notifications-ambient-blue" />

      <div className="notifications-page-container">
        {/* Header Row */}
        <div className="notifications-header-row">
          <div>
            <h1 className="notifications-main-title">System Notifications</h1>
            <p className="notifications-main-subtitle">
              Real-time activity logs, AI duplicate detection alerts, and authority resolution updates.
            </p>
          </div>

          <div className="notifications-actions-bar">
            <button
              type="button"
              className="mode-toggle-switch-btn"
              onClick={toggleThemeMode}
              title="Toggle Light / Dark Mode"
            >
              {isDarkMode ? (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                  </svg>
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            {notificationsList.length > 0 && (
              <button
                type="button"
                className="btn-action-secondary"
                onClick={handleMarkAllAsRead}
              >
                ✓ Mark All Read
              </button>
            )}

            <Link to="/dashboard" className="btn-action-teal" style={{ textDecoration: 'none' }}>
              ← Dashboard
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: '0.65rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          {['ALL', 'UNREAD', 'AI', 'RESOLVED'].map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-pill-btn ${filter === item ? 'active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item === 'AI' ? 'AI ALERTS' : item}
            </button>
          ))}
        </div>

        {/* Notification Feed Items List */}
        <div className="notifications-feed-list">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem' }}>
              Syncing notifications...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div style={{
              background: 'var(--card-bg, rgba(13, 23, 40, 0.85))',
              border: '1px solid var(--card-border, rgba(56, 189, 248, 0.22))',
              borderRadius: '20px',
              padding: '3.5rem 2rem',
              textAlign: 'center',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(13, 148, 136, 0.15)',
                color: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto'
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem', color: '#f8fafc' }}>
                No Notifications Found
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', maxWidth: '420px', margin: '0 auto 1.5rem auto', lineHeight: 1.5 }}>
                {filter === 'ALL'
                  ? 'Submit a civic report to receive real-time AI status updates and authority resolution alerts.'
                  : `No ${filter.toLowerCase()} notifications recorded.`}
              </p>
              <Link to="/report" className="btn-action-teal" style={{ textDecoration: 'none', display: 'inline-block' }}>
                + Submit New Report
              </Link>
            </div>
          ) : (
            filteredNotifications.map((n) => (
              <div
                key={n.id}
                className={`notification-card-item ${!n.read ? 'unread' : ''}`}
              >
                {renderIconBadge(n.type)}

                <div>
                  <div className="notif-item-title">
                    {!n.read && <span className="notif-unread-dot" title="Unread Notification" />}
                    <span>{n.title}</span>
                  </div>

                  <p className="notif-item-desc">{n.desc}</p>
                </div>

                <div className="notif-item-timestamp">{n.time}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
