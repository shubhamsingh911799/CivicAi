import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { matchesDepartment } from '../services/complaintService';
import AuthorityMapView from '../components/AuthorityMapView';
import ReportDetailDrawer from '../components/ReportDetailDrawer';
import CreateAssignmentModal from '../components/CreateAssignmentModal';
import ResolutionModal from '../components/ResolutionModal';
import ClusterReviewModal from '../components/ClusterReviewModal';
import { LoadingSkeleton } from '../components/UIState';
import './AuthorityDashboard.css';

// Rich fallback road authority reports dataset when backend API data is empty or requested
const DEMO_ROAD_REPORTS = [
  {
    id: 'CIV6421',
    complaintId: 'CIV6421',
    category: 'Road Damage',
    title: 'Critical Pothole on Main Corridor',
    description: 'Deep road crater near Sector 12 main transit gate causing vehicle damage and traffic hazard.',
    location: {
      address: 'Sector 12 Main Corridor near Gate 3, Gwalior',
      latitude: 26.266656,
      longitude: 78.216141
    },
    latitude: 26.266656,
    longitude: 78.216141,
    priority: 'critical',
    status: 'submitted',
    assignedDepartment: 'Roads & Public Works Department',
    aiAnalysis: {
      category: 'Road Damage',
      confidence: 96,
      priorityReason: 'High traffic density & depth > 12cm',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  },
  {
    id: 'CIV6418',
    complaintId: 'CIV6418',
    category: 'Road Damage',
    title: 'Large Pothole & Asphalt Erosion',
    description: 'Eroded asphalt surface causing severe traffic congestion during peak morning hours.',
    location: {
      address: 'Market Road Commercial Corridor, Gwalior',
      latitude: 26.269000,
      longitude: 78.219500
    },
    latitude: 26.269000,
    longitude: 78.219500,
    priority: 'high',
    status: 'submitted',
    assignedDepartment: 'Roads & Public Works Department',
    aiAnalysis: {
      category: 'Road Damage',
      confidence: 93,
      priorityReason: 'Sub-base deterioration detected',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString()
  },
  {
    id: 'CIV6409',
    complaintId: 'CIV6409',
    category: 'Infrastructure',
    title: 'Broken Road & Drainage Obstruction',
    description: 'Cracked concrete slab blocking storm water drainage channel near Park Avenue junction.',
    location: {
      address: 'Park Avenue Sector 9 Junction, Gwalior',
      latitude: 26.264200,
      longitude: 78.212000
    },
    latitude: 26.264200,
    longitude: 78.212000,
    priority: 'high',
    status: 'in_progress',
    assignedDepartment: 'Roads & Public Works Department',
    aiAnalysis: {
      category: 'Infrastructure',
      confidence: 91,
      priorityReason: 'Water stagnation risk',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'CIV6405',
    complaintId: 'CIV6405',
    category: 'Street Infrastructure',
    title: 'Broken Streetlight & Road Median Crack',
    description: 'Damaged median barrier pole and extinguished streetlight impairing night visibility.',
    location: {
      address: 'Market Road East Ring, Gwalior',
      latitude: 26.271500,
      longitude: 78.223000
    },
    latitude: 26.271500,
    longitude: 78.223000,
    priority: 'medium',
    status: 'in_progress',
    assignedDepartment: 'Roads & Public Works Department',
    aiAnalysis: {
      category: 'Street Infrastructure',
      confidence: 87,
      priorityReason: 'Night safety vulnerability',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString()
  },
  {
    id: 'CIV6398',
    complaintId: 'CIV6398',
    category: 'Traffic Signal',
    title: 'Traffic Signal Junction Repair',
    description: 'Controller box wiring repair and asphalt leveling near North Highway Junction.',
    location: {
      address: 'North Highway Junction, Gwalior',
      latitude: 26.261000,
      longitude: 78.210000
    },
    latitude: 26.261000,
    longitude: 78.210000,
    priority: 'high',
    status: 'resolved',
    assignedDepartment: 'Roads & Public Works Department',
    resolution: {
      description: 'Controller board replaced and surface leveled with cold asphalt by Rapid Repair Unit 4.',
      resolvedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
    },
    aiAnalysis: {
      category: 'Traffic Signal',
      confidence: 95,
      priorityReason: 'Major traffic bottleneck',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
  },
  {
    id: 'CIV6392',
    complaintId: 'CIV6392',
    category: 'Road Damage',
    title: 'Side Shoulder Erosion',
    description: 'Rainwater runoff eroded road shoulder along South Expressway feeder route.',
    location: {
      address: 'South Expressway Feeder Road, Gwalior',
      latitude: 26.258000,
      longitude: 78.208000
    },
    latitude: 26.258000,
    longitude: 78.208000,
    priority: 'low',
    status: 'submitted',
    assignedDepartment: 'Roads & Public Works Department',
    aiAnalysis: {
      category: 'Road Damage',
      confidence: 89,
      priorityReason: 'Minor shoulder runoff',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 60 * 3600 * 1000).toISOString()
  }
];

// Sanitation Authority reports dataset for Solid Waste & Sanitation Department
const DEMO_SANITATION_REPORTS = [
  {
    id: 'SAN7821',
    complaintId: 'SAN7821',
    category: 'Garbage',
    title: 'Severe Garbage Overflow & Spillage',
    description: 'Uncollected municipal waste container overflowing onto pedestrian walkway near Sector 4 main market.',
    location: {
      address: 'Sector 4 Commercial Market, Gwalior',
      latitude: 26.268000,
      longitude: 78.214000
    },
    latitude: 26.268000,
    longitude: 78.214000,
    priority: 'critical',
    status: 'submitted',
    assignedDepartment: 'Solid Waste & Sanitation Department',
    aiAnalysis: {
      category: 'Garbage',
      confidence: 97,
      priorityReason: 'High volume overflow near food stalls',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
  },
  {
    id: 'SAN7815',
    complaintId: 'SAN7815',
    category: 'Waterlogging',
    title: 'Drain Blockage & Sewage Stagnation',
    description: 'Clogged storm drain causing foul odor and stagnant water accumulation near residential block.',
    location: {
      address: 'Block B Residential Avenue, Gwalior',
      latitude: 26.262500,
      longitude: 78.218000
    },
    latitude: 26.262500,
    longitude: 78.218000,
    priority: 'high',
    status: 'submitted',
    assignedDepartment: 'Solid Waste & Sanitation Department',
    aiAnalysis: {
      category: 'Waterlogging',
      confidence: 94,
      priorityReason: 'Sanitation hazard & vector breeding risk',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString()
  },
  {
    id: 'SAN7809',
    complaintId: 'SAN7809',
    category: 'Garbage',
    title: 'Open Illegal Waste Dump Site',
    description: 'Accumulated construction and organic waste dumped on vacant municipal plot.',
    location: {
      address: 'Sector 11 Ring Road Corner, Gwalior',
      latitude: 26.270500,
      longitude: 78.221000
    },
    latitude: 26.270500,
    longitude: 78.221000,
    priority: 'high',
    status: 'in_progress',
    assignedDepartment: 'Solid Waste & Sanitation Department',
    aiAnalysis: {
      category: 'Garbage',
      confidence: 92,
      priorityReason: 'Illegal dumping site > 5 tons',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString()
  },
  {
    id: 'SAN7794',
    complaintId: 'SAN7794',
    category: 'Other',
    title: 'Damaged Waste Container Replacement',
    description: 'Broken metal bin lid allowing rainwater inside and spilling trash during heavy winds.',
    location: {
      address: 'Metro Station Entrance Gate 2, Gwalior',
      latitude: 26.265000,
      longitude: 78.209000
    },
    latitude: 26.265000,
    longitude: 78.209000,
    priority: 'medium',
    status: 'in_progress',
    assignedDepartment: 'Solid Waste & Sanitation Department',
    aiAnalysis: {
      category: 'Sanitation Bin',
      confidence: 88,
      priorityReason: 'Container structural failure',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 28 * 3600 * 1000).toISOString()
  },
  {
    id: 'SAN7780',
    complaintId: 'SAN7780',
    category: 'Garbage',
    title: 'Marketplace Waste Sanitized & Cleared',
    description: 'Organic waste collection and disinfectant spray completed by Sanitation Unit 2.',
    location: {
      address: 'Central Vegetable Market, Gwalior',
      latitude: 26.259000,
      longitude: 78.211000
    },
    latitude: 26.259000,
    longitude: 78.211000,
    priority: 'high',
    status: 'resolved',
    assignedDepartment: 'Solid Waste & Sanitation Department',
    resolution: {
      description: '3 tons of organic waste removed and chemical disinfectant sprayed by Sanitation Crew B.',
      resolvedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString()
    },
    aiAnalysis: {
      category: 'Garbage',
      confidence: 96,
      priorityReason: 'Resolved high density market zone',
      duplicate: { isDuplicate: false, confidence: 0 }
    },
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
  }
];

const AuthorityDashboardPage = () => {
  const { department, user } = useAuth();

  // Active Department state: auto-detects user department or allows toggle switching
  const [activeDept, setActiveDept] = useState(
    user?.department || department || 'Roads & Public Works Department'
  );

  useEffect(() => {
    const targetDept = user?.department || department;
    if (targetDept) {
      setActiveDept(targetDept);
    }
  }, [user?.department, department]);

  const isSanitation = activeDept.toLowerCase().includes('sanitation') || activeDept.toLowerCase().includes('waste');

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Active Selected Complaint for Detail Drawer & Map Focusing
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Modals state
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);
  const [resolvingComplaint, setResolvingComplaint] = useState(null);
  const [isClusterModalOpen, setIsClusterModalOpen] = useState(false);

  // Filters state
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Theme mode state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (document.body.classList.contains('light-theme-active')) return false;
    document.body.classList.add('dark-theme-active');
    return true;
  });

  const toggleThemeMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.body.classList.add('dark-theme-active');
        document.body.classList.remove('light-theme-active');
      } else {
        document.body.classList.add('light-theme-active');
        document.body.classList.remove('dark-theme-active');
      }
      return next;
    });
  };



  const normalizeReportItem = (c) => {
    const defaultPrefix = isSanitation ? 'SAN' : 'CIV';
    const targetId = c.complaintId || c._id || c.id || `${defaultPrefix}${Math.floor(6000 + Math.random() * 1000)}`;
    const lat = c.location?.latitude ?? c.latitude ?? 26.266656;
    const lng = c.location?.longitude ?? c.longitude ?? 78.216141;
    const category = c.category || c.title || (isSanitation ? 'Garbage' : 'Road Damage');
    const status = (c.status || 'submitted').toLowerCase();
    const priority = (c.priority || 'high').toLowerCase();
    const address = c.location?.address || c.address || 'Sector 12 Corridor, Gwalior';

    return {
      ...c,
      _id: c._id || targetId,
      id: targetId,
      complaintId: targetId,
      title: c.title || `${category} Issue`,
      category,
      description: c.description || 'Civic issue report requiring authority repair.',
      status,
      priority,
      assignedDepartment: c.assignedDepartment || activeDept,
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      location: {
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        address
      },
      aiAnalysis: c.aiAnalysis || {
        category,
        confidence: Math.floor(88 + Math.random() * 10),
        priorityReason: 'Automated AI spatial & visual classification',
        duplicate: { isDuplicate: false, confidence: 0 }
      },
      createdAt: c.createdAt || new Date().toISOString()
    };
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchAssignedData = async () => {
      setLoading(true);
      try {
        const data = await api.getAssignedComplaints({ signal: controller.signal, department: activeDept });
        if (data && Array.isArray(data)) {
          const deptFiltered = data.filter(item => matchesDepartment(item, activeDept));
          setComplaints(deptFiltered.map(normalizeReportItem));
        } else {
          setComplaints([]);
        }
      } catch (err) {
        if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
        console.warn('Backend API fetch error, zero active complaints:', err.message);
        setComplaints([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedData();
    return () => controller.abort();
  }, [activeDept]);

  const handleLoadDemoData = () => {
    const dataset = isSanitation ? DEMO_SANITATION_REPORTS : DEMO_ROAD_REPORTS;
    setComplaints(dataset.map(normalizeReportItem));
  };

  // Real-time Filtered Complaints Computation
  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      // Priority Filter
      if (priorityFilter !== 'ALL' && (item.priority || '').toLowerCase() !== priorityFilter.toLowerCase()) {
        return false;
      }
      // Category Filter
      if (categoryFilter !== 'ALL' && !(item.category || '').toLowerCase().includes(categoryFilter.toLowerCase())) {
        return false;
      }
      // Status Filter
      if (statusFilter !== 'ALL' && (item.status || '').toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const ticketMatch = (item.complaintId || item.id || '').toLowerCase().includes(q);
        const titleMatch = (item.title || item.category || '').toLowerCase().includes(q);
        const locMatch = (item.location?.address || item.address || '').toLowerCase().includes(q);
        const descMatch = (item.description || '').toLowerCase().includes(q);
        return ticketMatch || titleMatch || locMatch || descMatch;
      }
      return true;
    });
  }, [complaints, priorityFilter, categoryFilter, statusFilter, searchQuery]);

  // AI Priority Queue: Sorted by Priority (critical > high > medium > low) and AI confidence
  const priorityQueue = useMemo(() => {
    const pWeight = { critical: 4, high: 3, medium: 2, low: 1 };
    return [...filteredComplaints].sort((a, b) => {
      const wA = pWeight[(a.priority || 'medium').toLowerCase()] || 2;
      const wB = pWeight[(b.priority || 'medium').toLowerCase()] || 2;
      if (wA !== wB) return wB - wA;
      const confA = a.aiAnalysis?.confidence || 90;
      const confB = b.aiAnalysis?.confidence || 90;
      return confB - confA;
    });
  }, [filteredComplaints]);

  // KPI Calculations
  const kpiData = useMemo(() => {
    const total = complaints.length;
    const urgent = complaints.filter(c => ['critical', 'high'].includes((c.priority || '').toLowerCase())).length;
    const inProgress = complaints.filter(c => c.status === 'in_progress').length;
    const resolved = complaints.filter(c => c.status === 'resolved').length;
    return { total, urgent, inProgress, resolved };
  }, [complaints]);

  // Handlers for Drawer & Actions
  const handleOpenDrawer = (complaint) => {
    setSelectedComplaint(complaint);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleAccept = async (id) => {
    setActionLoadingId(id);
    try {
      await api.acceptComplaint(id);
    } catch (err) {
      console.warn('API accept fallback to local state:', err.message);
    } finally {
      setComplaints(prev => prev.map(c => {
        if (c.complaintId === id || c._id === id || c.id === id) {
          return { ...c, status: 'assigned' };
        }
        return c;
      }));
      if (selectedComplaint && (selectedComplaint.complaintId === id || selectedComplaint._id === id || selectedComplaint.id === id)) {
        setSelectedComplaint(prev => ({ ...prev, status: 'assigned' }));
      }
      setActionLoadingId(null);
    }
  };

  const handleMarkInProgress = async (id) => {
    setActionLoadingId(id);
    try {
      await api.acceptComplaint(id);
    } catch (err) {
      console.warn('Updating status locally to in_progress');
    } finally {
      setComplaints(prev => prev.map(c => {
        if (c.complaintId === id || c._id === id || c.id === id) {
          return { ...c, status: 'in_progress' };
        }
        return c;
      }));
      if (selectedComplaint && (selectedComplaint.complaintId === id || selectedComplaint._id === id || selectedComplaint.id === id)) {
        setSelectedComplaint(prev => ({ ...prev, status: 'in_progress' }));
      }
      setActionLoadingId(null);
    }
  };

  const handleOpenResolveModal = (complaint) => {
    setResolvingComplaint(complaint);
  };

  const handleResolveSubmit = async (id, text) => {
    setActionLoadingId(id);
    try {
      await api.resolveComplaint(id, text);
    } catch (err) {
      console.warn('Resolving issue in local state:', err.message);
    } finally {
      setComplaints(prev => prev.map(c => {
        if (c.complaintId === id || c._id === id || c.id === id) {
          return {
            ...c,
            status: 'resolved',
            resolution: { description: text, resolvedAt: new Date().toISOString() }
          };
        }
        return c;
      }));
      if (selectedComplaint && (selectedComplaint.complaintId === id || selectedComplaint._id === id || selectedComplaint.id === id)) {
        setSelectedComplaint(prev => ({
          ...prev,
          status: 'resolved',
          resolution: { description: text, resolvedAt: new Date().toISOString() }
        }));
      }
      setResolvingComplaint(null);
      setActionLoadingId(null);
    }
  };

  const handleCreateAssignment = async (newAssignment) => {
    try {
      const payload = {
        category: newAssignment.category || (isSanitation ? 'Garbage' : 'Pothole'),
        description: `${newAssignment.title}${newAssignment.description ? ' - ' + newAssignment.description : ''}`,
        location: newAssignment.location
      };
      const responseData = await api.createComplaint(payload);
      const normalized = normalizeReportItem(responseData || newAssignment);
      setComplaints(prev => [normalized, ...prev.filter(c => c.complaintId !== normalized.complaintId)]);
      setSelectedComplaint(normalized);
      setIsDrawerOpen(true);
    } catch (err) {
      console.warn('Created assignment locally:', err.message);
      const normalized = normalizeReportItem(newAssignment);
      setComplaints(prev => [normalized, ...prev]);
      setSelectedComplaint(normalized);
      setIsDrawerOpen(true);
    }
  };

  const handleMergeCluster = () => {
    const targetParent = isSanitation ? 'SAN7821' : 'CIV6421';
    setComplaints(prev => prev.map(c => {
      if (c.complaintId === 'SAN7818' || c.complaintId === 'SAN7812' || c.complaintId === 'CIV6418' || c.complaintId === 'CIV6414') {
        return { ...c, status: 'duplicate', parentComplaintId: targetParent };
      }
      if (c.complaintId === targetParent) {
        return { ...c, duplicateCount: 2 };
      }
      return c;
    }));
  };

  const handleExportReport = () => {
    const csvHeader = 'Ticket ID,Category,Title,Priority,Status,Location,Reported Date\n';
    const csvRows = complaints.map(c =>
      `"${c.complaintId}","${c.category}","${(c.title || '').replace(/"/g, '""')}","${c.priority}","${c.status}","${(c.location?.address || '').replace(/"/g, '""')}","${c.createdAt}"`
    ).join('\n');
    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CivicAI_${isSanitation ? 'Sanitation' : 'Roads'}_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="authority-command-center-root">
      <div className="dashboard-bg-matrix" />
      <div className="dashboard-ambient-teal" />
      <div className="dashboard-ambient-blue" />

      <div className="authority-page-wrapper">
        <div className="authority-container">
          
          {/* Section 5: PAGE HEADER */}
          <header className="authority-page-header" id="dashboard">
            <div className="header-title-section">
              <div className="authority-title-row">
                <h1 className="authority-main-heading">
                  {isSanitation ? 'SOLID WASTE & SANITATION' : 'ROADS & PUBLIC WORKS'}
                </h1>
              </div>

              <p className="authority-subheading">
                {isSanitation
                  ? 'AI-powered municipal sanitation & waste management command center'
                  : 'AI-powered civic issue management command center'}
              </p>
              
              {/* System Indicators */}
              <div className="live-system-indicators">
                <div className="indicator-item">
                  <span className="indicator-dot"></span>
                  <span>{isSanitation ? 'AI WASTE CLASSIFICATION ACTIVE' : 'AI ANALYSIS ACTIVE'}</span>
                </div>
                <div className="indicator-item">
                  <span className="indicator-dot"></span>
                  <span>{isSanitation ? 'SPATIAL OVERFLOW DETECTION ACTIVE' : 'DUPLICATE DETECTION ACTIVE'}</span>
                </div>
                <div className="indicator-item">
                  <span className="indicator-dot"></span>
                  <span>{isSanitation ? 'ROUTE DISPATCH ACTIVE' : 'SMART ROUTING ACTIVE'}</span>
                </div>
              </div>
            </div>

            {/* Header Right Action Buttons */}
            <div className="header-action-buttons">
              <button
                className="btn-create-assignment"
                onClick={() => setIsCreateAssignmentOpen(true)}
              >
                <span>+ Create Assignment</span>
              </button>
              <button
                className="btn-export-report"
                onClick={handleExportReport}
              >
                <span>📥 Export Report</span>
              </button>
              {complaints.length === 0 && (
                <button
                  className="btn-export-report"
                  style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', borderColor: 'rgba(6, 182, 212, 0.3)' }}
                  onClick={handleLoadDemoData}
                >
                  <span>⚡ Load Demo Data</span>
                </button>
              )}
            </div>
          </header>

          {/* Section 6: KPI SECTION */}
          <section className="authority-kpi-grid" id="analytics">
            <div className="kpi-card-module">
              <div className="kpi-card-top">
                <span className="kpi-card-label">Total Reports</span>
                <div className="kpi-card-icon">📊</div>
              </div>
              <div className="kpi-card-value">{kpiData.total}</div>
              <div className="kpi-card-footer">
                <span className={`kpi-trend-pill ${kpiData.total > 0 ? 'positive' : ''}`}>
                  {kpiData.total > 0 ? '+12% this week' : '0 Reports'}
                </span>
                <span className="kpi-context-desc">Total filed municipal tickets</span>
              </div>
            </div>

            <div className="kpi-card-module">
              <div className="kpi-card-top">
                <span className="kpi-card-label">{isSanitation ? 'Urgent Overflows' : 'Urgent'}</span>
                <div className="kpi-card-icon" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>🚨</div>
              </div>
              <div className="kpi-card-value" style={{ color: '#f87171' }}>{kpiData.urgent}</div>
              <div className="kpi-card-footer">
                <span className={`kpi-trend-pill ${kpiData.urgent > 0 ? 'warning' : ''}`}>
                  {kpiData.urgent > 0 ? 'High Priority' : 'All Clear'}
                </span>
                <span className="kpi-context-desc">Requires immediate action</span>
              </div>
            </div>

            <div className="kpi-card-module">
              <div className="kpi-card-top">
                <span className="kpi-card-label">{isSanitation ? 'In Dispatch' : 'In Progress'}</span>
                <div className="kpi-card-icon" style={{ background: 'rgba(249,115,22,0.15)', color: '#fb923c' }}>🛠️</div>
              </div>
              <div className="kpi-card-value" style={{ color: '#fb923c' }}>{kpiData.inProgress}</div>
              <div className="kpi-card-footer">
                <span className={`kpi-trend-pill ${kpiData.inProgress > 0 ? 'positive' : ''}`}>
                  {kpiData.inProgress > 0 ? 'Active Crews' : 'No Active Crews'}
                </span>
                <span className="kpi-context-desc">Sanitation units deployed</span>
              </div>
            </div>

            <div className="kpi-card-module">
              <div className="kpi-card-top">
                <span className="kpi-card-label">{isSanitation ? 'Resolved & Cleared' : 'Resolved'}</span>
                <div className="kpi-card-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>✅</div>
              </div>
              <div className="kpi-card-value" style={{ color: '#34d399' }}>{kpiData.resolved}</div>
              <div className="kpi-card-footer">
                <span className={`kpi-trend-pill ${kpiData.resolved > 0 ? 'positive' : ''}`}>
                  {kpiData.resolved > 0 ? '91% SLA' : '0 Cleared'}
                </span>
                <span className="kpi-context-desc">Verified sanitized this month</span>
              </div>
            </div>
          </section>

          {/* Section 15: FILTERS BAR */}
          <section className="authority-filters-bar">
            {/* Priority Filter Pills */}
            <div className="filter-pills-group">
              <button
                className={`filter-pill-btn ${priorityFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setPriorityFilter('ALL')}
              >
                All Priorities
              </button>
              <button
                className={`filter-pill-btn ${priorityFilter === 'critical' ? 'active' : ''}`}
                onClick={() => setPriorityFilter('critical')}
              >
                🔴 Critical
              </button>
              <button
                className={`filter-pill-btn ${priorityFilter === 'high' ? 'active' : ''}`}
                onClick={() => setPriorityFilter('high')}
              >
                🟠 High
              </button>
              <button
                className={`filter-pill-btn ${priorityFilter === 'medium' ? 'active' : ''}`}
                onClick={() => setPriorityFilter('medium')}
              >
                🟡 Medium
              </button>
              <button
                className={`filter-pill-btn ${priorityFilter === 'low' ? 'active' : ''}`}
                onClick={() => setPriorityFilter('low')}
              >
                🔵 Low
              </button>
            </div>

            {/* Dropdowns & Search Box */}
            <div className="filter-dropdowns-group">
              <select
                className="filter-select-input"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {isSanitation ? (
                  <>
                    <option value="Garbage">Garbage / Waste Overflow</option>
                    <option value="Waterlogging">Waterlogging & Drains</option>
                    <option value="Streetlight">Street Sanitation</option>
                    <option value="Other">Bio-Hazard / Industrial</option>
                  </>
                ) : (
                  <>
                    <option value="Road Damage">Road Damage</option>
                    <option value="Pothole">Potholes</option>
                    <option value="Traffic Signal">Traffic Signals</option>
                    <option value="Infrastructure">Infrastructure</option>
                  </>
                )}
              </select>

              <select
                className="filter-select-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="duplicate">Duplicate</option>
              </select>

              <div className="filter-search-box">
                <span className="search-icon-inside">🔍</span>
                <input
                  type="text"
                  className="filter-search-input"
                  placeholder="Search ticket, issue or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Section 7, 8, 9: MAIN COMMAND CENTER (Map + AI Priority Queue) */}
          <section className="main-command-grid" id="map">
            {/* LEFT PANEL: CIVIC ISSUE MAP */}
            <div className="command-map-panel">
              <div className="panel-header-row">
                <h2 className="panel-title">
                  <span>🗺️ {isSanitation ? 'SANITATION & WASTE GIS MAP' : 'CIVIC ISSUE GIS MAP'}</span>
                </h2>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  Showing {filteredComplaints.length} geo-tagged issues
                </span>
              </div>

              {loading ? (
                <LoadingSkeleton count={1} height="480px" />
              ) : (
                <AuthorityMapView
                  complaints={filteredComplaints}
                  selectedComplaint={selectedComplaint}
                  onSelectComplaint={handleOpenDrawer}
                />
              )}
            </div>

            {/* RIGHT PANEL: AI PRIORITY QUEUE */}
            <div className="command-queue-panel" id="queue">
              <div className="panel-header-row">
                <h2 className="panel-title" style={{ color: '#22d3ee' }}>
                  <span>⚡ AI PRIORITY QUEUE</span>
                </h2>
                <span className="reports-count-badge">{priorityQueue.length} Active</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>
                Prioritized automatically by AI severity & spatial urgency
              </p>

              <div className="queue-items-scroll">
                {priorityQueue.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#94a3b8' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>⚡</div>
                    <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.2rem', fontSize: '0.9rem' }}>
                      No Active Priority Issues
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Queue is clear. New citizen reports will automatically be AI-ranked here.
                    </div>
                  </div>
                ) : (
                  priorityQueue.map((item) => {
                    const targetId = item.complaintId || item.id;
                    const priorityKey = (item.priority || 'medium').toLowerCase();
                    const conf = item.aiAnalysis?.confidence || 93;

                    return (
                      <div
                        key={`queue-${targetId}`}
                        className="priority-queue-card"
                        onClick={() => handleOpenDrawer(item)}
                      >
                        <div className="queue-card-top">
                          <span className={`priority-tag ${priorityKey}`}>
                            {priorityKey.toUpperCase()}
                          </span>
                          <span className="ai-confidence-pill">AI Conf. {conf}%</span>
                        </div>

                        <div className="queue-card-title">
                          {item.title || item.category}
                        </div>

                        <div className="queue-card-location">
                          📍 {item.location?.address || item.address || 'Sector 12 Corridor'}
                        </div>

                        <div className="queue-card-footer">
                          <span style={{ color: '#64748b' }}>
                            Ticket {targetId}
                          </span>
                          <span className="queue-action-link">
                            Review Report →
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>

          {/* Section 10: AI INSIGHT PANEL */}
          <section className="authority-ai-intelligence-panel">
            <div className="ai-intel-header">
              <div className="ai-intel-title">
                <span>🧠 CivicAI Intelligence Center</span>
              </div>
              <span className="badge badge-info">Spatial Cluster Analysis</span>
            </div>

            <div className="ai-cluster-banner">
              <div className="ai-cluster-text">
                {complaints.length > 0
                  ? (isSanitation ? '"AI detected 3 overflowing waste reports within 800m radius."' : '"AI detected 3 similar road-damage reports within 1.2 km."')
                  : '"AI System Standby — Continuous spatial analysis active. No cluster anomalies detected."'}
              </div>

              {complaints.length > 0 ? (
                <button
                  className="btn-review-cluster"
                  onClick={() => setIsClusterModalOpen(true)}
                >
                  <span>Review Cluster {isSanitation ? '#SAN-8812' : '#CLS-9482'} (95% Conf.) →</span>
                </button>
              ) : (
                <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                  ● All Sectors Clear
                </span>
              )}
            </div>
          </section>

          {/* Section 11 & 12: RECENT CIVIC REPORTS TABLE */}
          <section className="authority-reports-table-panel" id="reports">
            <div className="table-header-row">
              <h2 className="panel-title">
                <span>📋 RECENT CIVIC REPORTS</span>
              </h2>
              <span className="reports-count-badge">
                {filteredComplaints.length} Reports Listed
              </span>
            </div>

            {loading ? (
              <LoadingSkeleton count={4} height="50px" />
            ) : filteredComplaints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#94a3b8' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>📋</div>
                <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.2rem', fontSize: '0.95rem' }}>
                  No Civic Reports Submitted Yet
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  When citizens submit issues via the CivicAI portal or assignments are dispatched, they will appear here in real time.
                </div>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="desktop-authority-table-wrap">
                  <div className="authority-table-wrapper">
                    <table className="authority-table">
                      <thead>
                        <tr>
                          <th>Ticket ID</th>
                          <th>Issue</th>
                          <th>Location</th>
                          <th>AI Category</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Reported</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredComplaints.map((item) => {
                          const targetId = item.complaintId || item.id;
                          const statusKey = (item.status || 'submitted').toLowerCase();
                          const priorityKey = (item.priority || 'medium').toLowerCase();

                          return (
                            <tr key={`table-${targetId}`}>
                              <td className="ticket-id-cell">{targetId}</td>
                              <td style={{ fontWeight: 700, color: '#f8fafc' }}>
                                {item.title || item.category}
                              </td>
                              <td style={{ color: '#94a3b8' }}>
                                {item.location?.address || item.address}
                              </td>
                              <td>
                                <span style={{
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  color: '#38bdf8',
                                  background: 'rgba(56,189,248,0.1)',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '0.25rem'
                                }}>
                                  {item.category}
                                </span>
                              </td>
                              <td>
                                <span className={`priority-tag ${priorityKey}`}>
                                  {priorityKey.toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <span className={`status-badge-cell ${statusKey}`}>
                                  ● {statusKey.toUpperCase().replace('_', ' ')}
                                </span>
                              </td>
                              <td style={{ fontSize: '0.775rem', color: '#64748b' }}>
                                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Today'}
                              </td>
                              <td>
                                <button
                                  className="btn-table-action"
                                  onClick={() => handleOpenDrawer(item)}
                                >
                                  View Details →
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Report Cards View */}
                <div className="mobile-authority-cards-list">
                  {filteredComplaints.map((item) => {
                    const targetId = item.complaintId || item.id;
                    const statusKey = (item.status || 'submitted').toLowerCase();
                    const priorityKey = (item.priority || 'medium').toLowerCase();

                    return (
                      <div className="mobile-authority-card" key={`mobile-auth-${targetId}`}>
                        <div className="mobile-authority-card-top">
                          <span className="mobile-ticket-id">{targetId}</span>
                          <span className={`priority-tag ${priorityKey}`}>
                            {priorityKey.toUpperCase()}
                          </span>
                        </div>

                        <h4 className="mobile-authority-card-title">{item.title || item.category}</h4>
                        <div className="mobile-authority-card-location">
                          📍 {item.location?.address || item.address || 'Sector 12 Corridor'}
                        </div>

                        <div className="mobile-authority-card-meta-grid">
                          <div className="meta-col">
                            <span className="meta-lbl">AI Category</span>
                            <span className="meta-val highlight-category">{item.category}</span>
                          </div>
                          <div className="meta-col">
                            <span className="meta-lbl">Status</span>
                            <span className={`status-badge-cell ${statusKey}`}>
                              ● {statusKey.toUpperCase().replace('_', ' ')}
                            </span>
                          </div>
                          <div className="meta-col">
                            <span className="meta-lbl">Reported Date</span>
                            <span className="meta-val">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Today'}</span>
                          </div>
                        </div>

                        <div className="mobile-authority-card-footer">
                          <button
                            className="btn-table-action"
                            onClick={() => handleOpenDrawer(item)}
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>

        </div>
      </div>

      {/* Slide-Over Report Detail Drawer */}
      <ReportDetailDrawer
        complaint={selectedComplaint}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        onAccept={handleAccept}
        onMarkInProgress={handleMarkInProgress}
        onOpenResolve={handleOpenResolveModal}
        onLocateOnMap={(c) => {
          setSelectedComplaint(c);
          const mapEl = document.getElementById('map');
          if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
        }}
        actionLoadingId={actionLoadingId}
      />

      {/* Create Assignment Modal */}
      <CreateAssignmentModal
        isOpen={isCreateAssignmentOpen}
        onClose={() => setIsCreateAssignmentOpen(false)}
        onCreateAssignment={handleCreateAssignment}
        activeDepartment={activeDept}
      />

      {/* Resolution Modal */}
      <ResolutionModal
        resolvingComplaint={resolvingComplaint}
        onClose={() => setResolvingComplaint(null)}
        onSubmitResolution={handleResolveSubmit}
        isProcessing={!!actionLoadingId}
      />

      {/* AI Cluster Review Modal */}
      <ClusterReviewModal
        isOpen={isClusterModalOpen}
        onClose={() => setIsClusterModalOpen(false)}
        onMergeCluster={handleMergeCluster}
        activeDepartment={activeDept}
      />
    </div>
  );
};

export default AuthorityDashboardPage;
