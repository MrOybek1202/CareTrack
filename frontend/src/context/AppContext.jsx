import React, {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'
import api from '../services/api'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export const AppProvider = ({ children }) => {
	const [patients, setPatients] = useState([])
	const [doctors, setDoctors] = useState([])
	const [diagnoses, setDiagnoses] = useState([])
	const [schedules, setSchedules] = useState([])
	const [appointments, setAppointments] = useState([])
	const [loading, setLoading] = useState(false)

	const fetchAll = useCallback(async () => {
		setLoading(true)
		const requests = await Promise.allSettled([
			api.get('/patients'),
			api.get('/doctors'),
			api.get('/diagnoses'),
			api.get('/schedules'),
			api.get('/appointments'),
		])

		const [pRes, dRes, diagRes, sRes, aRes] = requests

		if (pRes.status === 'fulfilled') setPatients(pRes.value.data || [])
		if (dRes.status === 'fulfilled') setDoctors(dRes.value.data || [])
		if (diagRes.status === 'fulfilled') setDiagnoses(diagRes.value.data || [])
		if (
			diagRes.status === 'rejected' &&
			diagRes.reason?.response?.status === 403
		)
			setDiagnoses([])
		if (sRes.status === 'fulfilled') setSchedules(sRes.value.data || [])
		if (aRes.status === 'fulfilled') setAppointments(aRes.value.data || [])

		requests.forEach(result => {
			if (
				result.status === 'rejected' &&
				result.reason?.response?.status !== 403
			) {
				console.error('Failed to fetch data', result.reason)
			}
		})
		setLoading(false)
	}, [])

	useEffect(() => {
		if (localStorage.getItem('caretrackToken')) {
			fetchAll()
		}

		const handleAuthChange = () => {
			if (localStorage.getItem('caretrackToken')) {
				fetchAll()
			} else {
				setPatients([])
				setDoctors([])
				setDiagnoses([])
				setSchedules([])
				setAppointments([])
			}
		}

		window.addEventListener('caretrack-auth-changed', handleAuthChange)
		return () =>
			window.removeEventListener('caretrack-auth-changed', handleAuthChange)
	}, [fetchAll])

	const addDiagnosis = async payload => {
		const res = await api.post('/diagnoses', payload)
		setDiagnoses(s => [res.data, ...s])
		await fetchAll()
		return res.data
	}

	const createPatient = async payload => {
		const res = await api.post('/patients', payload)
		setPatients(list => [res.data, ...list])
		await fetchAll()
		return res.data
	}

	const updatePatient = async (id, payload) => {
		const res = await api.put(`/patients/${id}`, payload)
		setPatients(list => list.map(p => (p.id === id ? res.data : p)))
		await fetchAll()
		return res.data
	}

	const deletePatient = async id => {
		await api.delete(`/patients/${id}`)
		await fetchAll()
	}

	const transferPatient = async (id, { targetDoctorId, date, time }) => {
		const res = await api.post(`/patients/${id}/transfer`, {
			targetDoctorId,
			date,
			time,
		})
		await fetchAll()
		return res.data
	}

	const createDoctor = async payload => {
		const res = await api.post('/doctors', payload)
		setDoctors(d => [...d, res.data])
		return res.data
	}

	const updateDoctor = async (id, payload) => {
		const res = await api.put(`/doctors/${id}`, payload)
		setDoctors(list => list.map(d => (d.id === id ? res.data : d)))
		await fetchAll()
		return res.data
	}

	const deleteDoctor = async (id, reassignTo) => {
		await api.delete(`/doctors/${id}`, { data: { reassignTo } })
		await fetchAll()
	}

	const updateAppointmentStatus = async (id, status) => {
		const res = await api.put(`/appointments/${id}`, { status })
		setAppointments(list =>
			list.map(appointment => (appointment.id === id ? res.data : appointment)),
		)
		return res.data
	}

	const updateAppointment = async (id, payload) => {
		const res = await api.put(`/appointments/${id}`, payload)
		await fetchAll()
		return res.data
	}

	const deleteAppointment = async id => {
		await api.delete(`/appointments/${id}`)
		await fetchAll()
	}

	const createAppointment = async payload => {
		const res = await api.post('/appointments', payload)
		await fetchAll()
		return res.data
	}

	return (
		<AppContext.Provider
			value={{
				patients,
				doctors,
				diagnoses,
				schedules,
				appointments,
				loading,
				fetchAll,
				addDiagnosis,
				createPatient,
				updatePatient,
				deletePatient,
				transferPatient,
				createDoctor,
				updateDoctor,
				deleteDoctor,
				updateAppointmentStatus,
				updateAppointment,
				createAppointment,
				deleteAppointment,
			}}
		>
			{children}
		</AppContext.Provider>
	)
}
