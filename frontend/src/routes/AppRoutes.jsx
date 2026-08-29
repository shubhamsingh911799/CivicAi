import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import ReportIssuePage from '../pages/ReportIssuePage';
import ComplaintsPage from '../pages/ComplaintsPage';
import AuthorityDashboardPage from '../pages/AuthorityDashboardPage';
import AuthorityComplaintDetailsPage from '../pages/AuthorityComplaintDetailsPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import AdminComplaintDetailsPage from '../pages/AdminComplaintDetailsPage';

const AppRoutes = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/report" element={<ReportIssuePage />} />
        <Route path="/complaints" element={<ComplaintsPage />} />
        
        {/* Phase 6 Authority Portal Routes */}
        <Route path="/authority" element={<AuthorityDashboardPage />} />
        <Route path="/authority/dashboard" element={<AuthorityDashboardPage />} />
        <Route path="/authority/complaints/:id" element={<AuthorityComplaintDetailsPage />} />

        {/* Phase 7 Admin Portal Routes */}
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/complaints/:id" element={<AdminComplaintDetailsPage />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </MainLayout>
  );
};

export default AppRoutes;
