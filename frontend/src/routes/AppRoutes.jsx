import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import ReportIssuePage from '../pages/ReportIssuePage';
import ComplaintsPage from '../pages/ComplaintsPage';
import AuthorityDashboardPage from '../pages/AuthorityDashboardPage';
import AuthorityComplaintDetailsPage from '../pages/AuthorityComplaintDetailsPage';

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

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </MainLayout>
  );
};

export default AppRoutes;
