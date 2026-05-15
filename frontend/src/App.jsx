import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import DiagnosesPage from './pages/DiagnosesPage'
import DoctorList from './pages/DoctorList'
import DoctorProfilePage from './pages/DoctorProfilePage'
import LoginPage from './pages/LoginPage'
import PatientList from './pages/PatientList'
import PatientProfilePage from './pages/PatientProfilePage'
import ProtectedRoute from './routes/ProtectedRoute'

const App = () => {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Routes>
					<Route path='/login' element={<LoginPage />} />
					<Route
						path='/'
						element={
							<ProtectedRoute roles={['admin', 'clinician', 'receptionist']}>
								<Dashboard />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/patients'
						element={
							<ProtectedRoute roles={['admin', 'clinician', 'receptionist']}>
								<PatientList />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/patients/:id'
						element={
							<ProtectedRoute roles={['admin', 'clinician', 'receptionist']}>
								<PatientProfilePage />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/doctors'
						element={
							<ProtectedRoute roles={['admin', 'clinician', 'receptionist']}>
								<DoctorList />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/doctors/:id'
						element={
							<ProtectedRoute roles={['admin', 'clinician', 'receptionist']}>
								<DoctorProfilePage />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/diagnoses'
						element={
							<ProtectedRoute roles={['admin', 'clinician']}>
								<DiagnosesPage />
							</ProtectedRoute>
						}
					/>
					<Route path='*' element={<Navigate to='/' replace />} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	)
}

export default App
