import {
	CalendarDays,
	ChevronRight,
	Edit,
	PlusCircle,
	Stethoscope,
	Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import UploadAvatar from '../components/UploadAvatar'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const PatientProfilePage = () => {
	const { id } = useParams()
	const navigate = useNavigate()
	const { hasRole } = useAuth()
	const {
		updatePatient,
		addDiagnosis,
		deletePatient,
		doctors,
		transferPatient,
		schedules,
	} = useApp()

	const [record, setRecord] = useState(null)
	const [loading, setLoading] = useState(true)
	const [showEdit, setShowEdit] = useState(false)
	const [showDiag, setShowDiag] = useState(false)
	const [showTransfer, setShowTransfer] = useState(false)
	const [showSchedule, setShowSchedule] = useState(false)

	const [form, setForm] = useState({
		fullName: '',
		age: '',
		gender: '',
		phone: '',
		email: '',
		bloodGroup: '',
		allergies: '',
		address: '',
		assignedDoctorId: '',
		avatar: '',
	})
	const [diagForm, setDiagForm] = useState({
		icdCode: '',
		description: '',
		severity: 'Medium',
	})

	useEffect(() => {
		let mounted = true
		const load = async () => {
			setLoading(true)
			try {
				const res = await api.get(`/patients/${id}`)
				if (!mounted) return
				setRecord(res.data)
				const p = res.data.patient || {}
				setForm({
					fullName: p.fullName || '',
					age: p.age || '',
					gender: p.gender || '',
					phone: p.phone || '',
					email: p.email || '',
					bloodGroup: p.bloodGroup || '',
					allergies: p.allergies || '',
					address: p.address || '',
					assignedDoctorId: p.assignedDoctorId || '',
					avatar: p.avatar || '',
				})
			} catch (e) {
				console.error(e)
			} finally {
				setLoading(false)
			}
		}
		load()
		return () => {
			mounted = false
		}
	}, [id])

	if (loading)
		return (
			<div className='surface-card p-16 text-center font-semibold text-outline'>
				Loading patient profile...
			</div>
		)
	if (!record)
		return (
			<div className='surface-card p-16 text-center font-semibold text-outline'>
				Patient not found.
			</div>
		)

	const { patient, assignedDoctor, diagnoses } = record
	const canManageDiagnoses = hasRole('admin', 'clinician')

	const handleEditSave = async () => {
		try {
			const updated = await updatePatient(patient.id, form)
			setRecord(cur => ({ ...cur, patient: updated }))
			setShowEdit(false)
		} catch (e) {
			console.error(e)
		}
	}

	const handleAddDiagnosis = async () => {
		try {
			const diag = await addDiagnosis({ ...diagForm, patientId: patient.id })
			setRecord(cur => ({
				...cur,
				diagnoses: [diag, ...(cur.diagnoses || [])],
			}))
			setDiagForm({ icdCode: '', description: '', severity: 'Medium' })
			setShowDiag(false)
		} catch (e) {
			console.error(e)
		}
	}

	const handleDelete = async () => {
		if (!window.confirm(`Delete ${patient.fullName}?`)) return
		await deletePatient(patient.id)
		navigate('/patients')
	}

	return (
		<div className='space-y-10'>
			<header className='flex flex-col justify-between gap-4 md:flex-row md:items-center'>
				<div className='flex items-center gap-6'>
					<Avatar src={patient.avatar} name={patient.fullName} size={96} />
					<div>
						<p className='mb-1 text-sm font-semibold text-on-surface-variant'>
							Patient Profile
						</p>
						<h1 className='text-3xl font-semibold'>{patient.fullName}</h1>
						<Link
							to='/patients'
							className='mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary'
						>
							Back to directory <ChevronRight className='h-4 w-4 rotate-180' />
						</Link>
					</div>
				</div>
				{hasRole('admin', 'clinician') && (
					<div className='flex items-center gap-2'>
						<button
							onClick={() => setShowDiag(true)}
							className='flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary'
						>
							<PlusCircle className='h-4 w-4' /> Add Diagnosis
						</button>
						<button
							onClick={() => setShowEdit(true)}
							className='flex items-center gap-2 rounded-full border border-primary/20 bg-white px-6 py-2 text-sm font-semibold text-primary'
						>
							<Edit className='h-4 w-4' /> Edit Profile
						</button>
						<button
							onClick={() => setShowTransfer(true)}
							className='flex items-center gap-2 rounded-full border border-primary/20 bg-white px-6 py-2 text-sm font-semibold text-primary'
						>
							<Stethoscope className='h-4 w-4' /> Transfer Patient
						</button>
						{hasRole('admin') && (
							<button
								onClick={handleDelete}
								className='flex h-10 w-10 items-center justify-center rounded-full border border-error/20 bg-white text-error hover:bg-error-container'
								title='Delete patient'
							>
								<Trash2 className='h-4 w-4' />
							</button>
						)}
					</div>
				)}
			</header>

			<div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
				<section className='surface-card p-6 lg:col-span-8'>
					<div className='mb-4 flex items-center justify-between'>
						<h2 className='text-xl font-semibold'>Diagnosis History</h2>
						<button className='text-sm text-primary'>View All</button>
					</div>
					{!diagnoses || diagnoses.length === 0 ? (
						<p className='py-16 text-center text-on-surface-variant'>
							No diagnoses recorded.
						</p>
					) : (
						<div className='space-y-4'>
							{diagnoses.map(d => (
								<div key={d.id} className='rounded-lg border p-3'>
									<div className='flex items-center justify-between'>
										<div className='font-semibold'>{d.description}</div>
										<div className='text-xs text-on-surface-variant'>
											{new Date(d.createdAt).toLocaleDateString()}
										</div>
									</div>
									<div className='text-sm text-on-surface-variant'>
										ICD: <span className='font-mono'>{d.icdCode}</span> —{' '}
										{d.severity}
									</div>
								</div>
							))}
						</div>
					)}
				</section>

				<aside className='space-y-6 lg:col-span-4'>
					<section className='surface-card p-6'>
						<h3 className='text-lg font-semibold'>Contact Information</h3>
						<div className='mt-4 space-y-3'>
							<div>
								<div className='text-xs text-on-surface-variant'>
									Phone Number
								</div>
								<div className='font-semibold'>{patient.phone}</div>
							</div>
							<div>
								<div className='text-xs text-on-surface-variant'>Record ID</div>
								<div className='font-semibold'>{patient.id?.toUpperCase()}</div>
							</div>
							<div>
								<div className='text-xs text-on-surface-variant'>
									Emergency Contact
								</div>
								<div className='font-semibold'>{patient.emergencyContact}</div>
							</div>
							<div>
								<div className='text-xs text-on-surface-variant'>
									Assigned Doctor
								</div>
								<div className='font-semibold'>
									{assignedDoctor?.fullName || 'Unassigned'}
								</div>
							</div>
						</div>
						<div className='mt-4'>
							{canManageDiagnoses && (
								<button
									onClick={() => setShowDiag(true)}
									className='w-full flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-on-primary'
								>
									<PlusCircle className='h-4 w-4' /> Add New Diagnosis
								</button>
							)}
							<button
								onClick={() => setShowSchedule(true)}
								className='w-full mt-2 flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-semibold'
							>
								{' '}
								<CalendarDays className='h-4 w-4' /> Schedule Appointment
							</button>
						</div>
					</section>
				</aside>
			</div>

			<EditPatientModal
				show={showEdit}
				onClose={() => setShowEdit(false)}
				form={form}
				setForm={setForm}
				onSave={handleEditSave}
				doctors={doctors || []}
			/>
			<AddDiagnosisModal
				show={showDiag}
				onClose={() => setShowDiag(false)}
				form={diagForm}
				setForm={setDiagForm}
				onSave={handleAddDiagnosis}
			/>
			<TransferPatientModal
				show={showTransfer}
				onClose={() => setShowTransfer(false)}
				patient={patient}
				doctors={doctors || []}
				onTransfer={async payload => {
					const result = await transferPatient(patient.id, payload)
					setRecord(cur => ({ ...cur, patient: result.patient }))
					setShowTransfer(false)
				}}
				schedulesAvailable={schedules || []}
			/>
			<ScheduleAppointmentModal
				show={showSchedule}
				onClose={() => setShowSchedule(false)}
				patient={patient}
				doctor={assignedDoctor}
				schedulesAvailable={schedules || []}
				onSchedule={async payload => {
					const result = await transferPatient(patient.id, payload)
					setRecord(cur => ({ ...cur, patient: result.patient }))
					setShowSchedule(false)
				}}
			/>
		</div>
	)
}

export default PatientProfilePage

/* Modals */
function EditPatientModal({ show, onClose, form, setForm, onSave, doctors }) {
	if (!show) return null
	return (
		<div className='fixed inset-0 z-50 grid place-items-center bg-black/40 p-4'>
			<div className='w-full max-w-3xl rounded-lg bg-white p-6'>
				<h3 className='mb-4 text-lg font-semibold'>Edit Patient</h3>
				<div className='grid gap-3 sm:grid-cols-2'>
					<div className='sm:col-span-2'>
						<label className='block text-sm font-medium'>Full Name</label>
						<input
							value={form.fullName}
							onChange={e => setForm({ ...form, fullName: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Age</label>
						<input
							value={form.age}
							onChange={e => setForm({ ...form, age: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Gender</label>
						<input
							value={form.gender}
							onChange={e => setForm({ ...form, gender: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div className='sm:col-span-2'>
						<label className='block text-sm font-medium'>Phone Number</label>
						<input
							value={form.phone}
							onChange={e => setForm({ ...form, phone: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div className='sm:col-span-2'>
						<label className='block text-sm font-medium'>Email Address</label>
						<input
							value={form.email}
							onChange={e => setForm({ ...form, email: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Blood Group</label>
						<input
							value={form.bloodGroup}
							onChange={e => setForm({ ...form, bloodGroup: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Allergies</label>
						<input
							value={form.allergies}
							onChange={e => setForm({ ...form, allergies: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div className='sm:col-span-2'>
						<label className='block text-sm font-medium'>Address</label>
						<input
							value={form.address}
							onChange={e => setForm({ ...form, address: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div className='sm:col-span-2'>
						<label className='block text-sm font-medium'>Assigned Doctor</label>
						<select
							value={form.assignedDoctorId}
							onChange={e =>
								setForm({ ...form, assignedDoctorId: e.target.value })
							}
							className='w-full rounded border p-2'
						>
							<option value=''>Unassigned</option>
							{doctors.map(d => (
								<option key={d.id} value={d.id}>
									{d.fullName} — {d.specialization}
								</option>
							))}
						</select>
					</div>
					<div className='sm:col-span-2'>
						<UploadAvatar
							value={form.avatar}
							onChange={dataUrl => setForm({ ...form, avatar: dataUrl })}
						/>
					</div>
				</div>
				<div className='mt-4 flex justify-end gap-2'>
					<button onClick={onClose} className='rounded border px-4 py-2'>
						Cancel
					</button>
					<button
						onClick={onSave}
						className='rounded bg-primary px-4 py-2 text-on-primary'
					>
						Save
					</button>
				</div>
			</div>
		</div>
	)
}

function AddDiagnosisModal({ show, onClose, form, setForm, onSave }) {
	if (!show) return null
	return (
		<div className='fixed inset-0 z-50 grid place-items-center bg-black/40 p-4'>
			<div className='w-full max-w-md rounded-lg bg-white p-6'>
				<h3 className='mb-4 text-lg font-semibold'>Add Diagnosis</h3>
				<div className='space-y-3'>
					<div>
						<label className='block text-sm font-medium'>ICD Code</label>
						<input
							value={form.icdCode}
							onChange={e => setForm({ ...form, icdCode: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Description</label>
						<input
							value={form.description}
							onChange={e => setForm({ ...form, description: e.target.value })}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Severity</label>
						<select
							value={form.severity}
							onChange={e => setForm({ ...form, severity: e.target.value })}
							className='w-full rounded border p-2'
						>
							<option>High</option>
							<option>Medium</option>
							<option>Low</option>
						</select>
					</div>
				</div>
				<div className='mt-4 flex justify-end gap-2'>
					<button onClick={onClose} className='rounded border px-4 py-2'>
						Cancel
					</button>
					<button
						onClick={onSave}
						className='rounded bg-primary px-4 py-2 text-on-primary'
					>
						Add
					</button>
				</div>
			</div>
		</div>
	)
}

function TransferPatientModal({
	show,
	onClose,
	patient,
	doctors,
	onTransfer,
	schedulesAvailable = [],
}) {
	const [targetDoctorId, setTargetDoctorId] = useState('')
	const [selectedSlot, setSelectedSlot] = useState(null)
	const [date, setDate] = useState('')

	if (!show) return null

	const eligible = doctors.filter(
		d => d.id !== patient.assignedDoctorId && d.status !== 'On Leave',
	)
	const slots = schedulesAvailable
		.filter(s => s.doctorId === targetDoctorId)
		.flatMap(s =>
			(s.slots || [])
				.filter(sl => !sl.patientId)
				.map(sl => ({ date: s.date, time: sl.time })),
		)

	return (
		<div className='fixed inset-0 z-50 grid place-items-center bg-black/40 p-4'>
			<div className='w-full max-w-lg rounded-lg bg-white p-6'>
				<h3 className='mb-4 text-lg font-semibold'>Transfer Patient</h3>
				<div className='space-y-3'>
					<div>
						<label className='block text-sm font-medium'>Select Doctor</label>
						<select
							value={targetDoctorId}
							onChange={e => {
								setTargetDoctorId(e.target.value)
								setSelectedSlot(null)
							}}
							className='w-full rounded border p-2'
						>
							<option value=''>Choose doctor</option>
							{eligible.map(d => (
								<option key={d.id} value={d.id}>
									{d.fullName} — {d.specialization}
								</option>
							))}
						</select>
					</div>
					<div>
						<label className='block text-sm font-medium'>Date</label>
						<input
							type='date'
							value={date}
							onChange={e => setDate(e.target.value)}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Available Slots</label>
						<div className='grid grid-cols-2 gap-2'>
							{slots.filter(s => !date || s.date === date).length === 0 ? (
								<div className='text-sm text-on-surface-variant'>No slots</div>
							) : (
								slots
									.filter(s => !date || s.date === date)
									.map((s, i) => (
										<button
											key={i}
											onClick={() => setSelectedSlot(s)}
											className={`rounded border p-2 ${selectedSlot?.time === s.time ? 'bg-primary text-white' : ''}`}
										>
											{s.date} {s.time}
										</button>
									))
							)}
						</div>
					</div>
				</div>
				<div className='mt-4 flex justify-end gap-2'>
					<button onClick={onClose} className='rounded border px-4 py-2'>
						Cancel
					</button>
					<button
						onClick={async () => {
							if (!targetDoctorId || !selectedSlot) {
								alert('Select doctor and slot')
								return
							}
							await onTransfer({
								targetDoctorId,
								date: selectedSlot.date,
								time: selectedSlot.time,
							})
						}}
						className='rounded bg-primary px-4 py-2 text-on-primary'
					>
						Transfer
					</button>
				</div>
			</div>
		</div>
	)
}

function ScheduleAppointmentModal({
	show,
	onClose,
	patient,
	doctor,
	schedulesAvailable = [],
	onSchedule,
}) {
	const [date, setDate] = useState('')
	const [selectedSlot, setSelectedSlot] = useState(null)
	if (!show) return null
	const slots = schedulesAvailable
		.filter(s => s.doctorId === patient.assignedDoctorId)
		.flatMap(s =>
			(s.slots || [])
				.filter(sl => !sl.patientId)
				.map(sl => ({ date: s.date, time: sl.time })),
		)
	const visible = slots.filter(s => !date || s.date === date)
	return (
		<div className='fixed inset-0 z-50 grid place-items-center bg-black/40 p-4'>
			<div className='w-full max-w-lg rounded-lg bg-white p-6'>
				<h3 className='mb-4 text-lg font-semibold'>Schedule Appointment</h3>
				<div className='space-y-3'>
					<div>
						<label className='block text-sm font-medium'>Date</label>
						<input
							type='date'
							value={date}
							onChange={e => setDate(e.target.value)}
							className='w-full rounded border p-2'
						/>
					</div>
					<div>
						<label className='block text-sm font-medium'>Available Slots</label>
						<div className='grid grid-cols-2 gap-2'>
							{visible.length === 0 ? (
								<div className='text-sm text-on-surface-variant'>No slots</div>
							) : (
								visible.map((s, i) => (
									<button
										key={i}
										onClick={() => setSelectedSlot(s)}
										className={`rounded border p-2 ${selectedSlot?.time === s.time ? 'bg-primary text-white' : ''}`}
									>
										{s.date} {s.time}
									</button>
								))
							)}
						</div>
					</div>
				</div>
				<div className='mt-4 flex justify-end gap-2'>
					<button onClick={onClose} className='rounded border px-4 py-2'>
						Cancel
					</button>
					<button
						onClick={() =>
							selectedSlot &&
							onSchedule({
								targetDoctorId: patient.assignedDoctorId,
								date: selectedSlot.date,
								time: selectedSlot.time,
							})
						}
						className='rounded bg-primary px-4 py-2 text-on-primary'
					>
						Schedule
					</button>
				</div>
			</div>
		</div>
	)
}
