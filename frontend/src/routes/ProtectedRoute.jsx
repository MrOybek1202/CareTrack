import React from 'react';
import { Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';

const defaultRouteByRole = {
  admin: '/',
  clinician: '/',
  receptionist: '/'
};

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full border-4 border-indigo-100 border-t-indigo-500 animate-spin" />
          <p className="font-semibold text-slate-500">Loading CareTrack...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={defaultRouteByRole[user.role] || '/patients'} replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

export default ProtectedRoute;
