import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/PatientList';
import PatientProfilePage from './pages/PatientProfilePage';
import DoctorList from './pages/DoctorList';
import DiagnosesPage from './pages/DiagnosesPage';
import LoginPage from './pages/LoginPage';
import MainLayout from './layouts/MainLayout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-[--color-natural-bg] font-sans">
       <div className="text-center space-y-4">
         <div className="w-12 h-12 border-4 border-[--color-natural-primary] border-t-transparent rounded-full animate-spin mx-auto"></div>
         <p className="text-[--color-natural-text-muted] font-bold">Initializing CareTrack...</p>
       </div>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  
  return (
    <MainLayout>
      {children}
    </MainLayout>
  );
};


function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/patients" 
            element={
              <ProtectedRoute>
                <PatientList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/patients/:id" 
            element={
              <ProtectedRoute>
                <PatientProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/doctors" 
            element={
              <ProtectedRoute>
                <DoctorList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/diagnoses" 
            element={
              <ProtectedRoute>
                <DiagnosesPage />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
