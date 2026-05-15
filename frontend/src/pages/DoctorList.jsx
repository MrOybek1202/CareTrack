import {
	CheckCircle2,
	Clock,
	Mail,
	MoreHorizontal,
	Pencil,
	Plus,
	Search,
	Trash2,
	TrendingUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import UploadAvatar from '../components/UploadAvatar'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

const emptyDoctor = {
	fullName: '',
	specialization: '',
	department: 'Cardiology',
	contactInfo: '',
	availability: 'Available Today',
	experience: '',
	status: 'Active',
	avatar: '',
}

const departments = [
	'Cardiology',
	'Neurology',
	'Dermatology',
	'Orthopedics',
	'Pediatrics',
]
const doctorStatuses = ['Active', 'On Leave', 'Inactive']
const availabilityOptions = [
	'Available Today',
	'On Call',
	'In Consultation',
	'Fully Booked',
]
const badgeClass = {
	Cardiology: 'bg-primary-fixed text-on-primary-fixed',
	Neurology: 'bg-tertiary-fixed text-on-tertiary-fixed',
	Dermatology: 'bg-surface-variant text-on-surface-variant',
	Orthopedics: 'bg-secondary-container/40 text-on-secondary-container',
	Pediatrics: 'bg-surface-container text-on-surface-variant',
}

const DoctorList = () => {
	const [search, setSearch] = useState('')
	const [formOpen, setFormOpen] = useState(false)
	const [editingDoctor, setEditingDoctor] = useState(null)
	const [deleteTarget, setDeleteTarget] = useState(null)
	const [reassignTo, setReassignTo] = useState('')
	const [form, setForm] = useState(emptyDoctor)
	const { hasRole } = useAuth()
	const {
		doctors,
		patients,
		loading,
		createDoctor,
		updateDoctor,
		deleteDoctor,
	} = useApp()
	const isAdmin = hasRole('admin')

	const filteredDoctors = useMemo(() => {
		const normalizedSearch = search.trim().toLowerCase()
		if (!normalizedSearch) return doctors

		return doctors.filter(doctor =>
			[
				doctor.fullName,
				doctor.specialization,
				doctor.department,
				doctor.contactInfo,
				doctor.availability,
				doctor.status,
			]
				.filter(Boolean)
				.some(value => String(value).toLowerCase().includes(normalizedSearch)),
		)
	}, [doctors, search])

	const activeDoctors = useMemo(
		() => doctors.filter(doctor => doctor.status === 'Active').length,
		[doctors],
	)

	const openCreateForm = () => {
		setEditingDoctor(null)
		setForm(emptyDoctor)
		setFormOpen(true)
	}

	const openEditForm = doctor => {
		setEditingDoctor(doctor)
		setForm({
			fullName: doctor.fullName,
			specialization: doctor.specialization,
			department: doctor.department,
			contactInfo: doctor.contactInfo,
			availability: doctor.availability || 'Available Today',
			experience: doctor.experience || '',
			status: doctor.status || 'Active',
			avatar: doctor.avatar,
		})
		setFormOpen(true)
	}

	const handleSubmit = async event => {
		event.preventDefault()

		if (editingDoctor) {
			await updateDoctor(editingDoctor.id, form)
		} else {
			await createDoctor(form)
		}

		setFormOpen(false)
	}

	const handleDelete = async doctor => {
		setDeleteTarget(doctor)
		const firstReplacement = doctors.find(
			item => item.id !== doctor.id && item.department === doctor.department,
		)
		setReassignTo(firstReplacement?.id || '')
	}

	const confirmDelete = async () => {
		if (!deleteTarget || !reassignTo) return
		await deleteDoctor(deleteTarget.id, reassignTo)
		setDeleteTarget(null)
		setReassignTo('')
	}

	return (
		<div className='space-y-10'>
			<section className='flex flex-col justify-between gap-6 md:flex-row md:items-center'>
				<div>
					<h1 className='text-4xl font-bold tracking-[-0.02em] text-text-dark'>
						Our Specialists
					</h1>
					<p className='mt-2 text-base text-on-surface-variant'>
						Manage your clinical team and their schedules.
					</p>
				</div>
				<div className='flex flex-col gap-3 sm:flex-row'>
					<div className='relative'>
						<Search className='absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary' />
						<input
							value={search}
							onChange={event => setSearch(event.target.value)}
							placeholder='Search doctors...'
							className='pill-input w-full pl-12 shadow-sm sm:w-72'
						/>
					</div>
					{isAdmin && (
						<button
							onClick={openCreateForm}
							className='flex items-center justify-center gap-2 rounded-full bg-tertiary px-8 py-3 text-sm font-semibold text-on-tertiary hover:shadow-lg active:scale-95'
						>
							<Plus className='h-5 w-5' />
							Add Doctor
						</button>
					)}
				</div>
			</section>

			{loading ? (
				<div className='surface-card p-16 text-center font-semibold text-outline'>
					Loading specialists...
				</div>
			) : filteredDoctors.length === 0 ? (
				<div className='surface-card p-16 text-center font-semibold text-outline'>
					No specialists found.
				</div>
			) : (
				<section className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
					{filteredDoctors.map((doctor, index) => (
						<article
							key={doctor.id}
							className='surface-card flex flex-col items-center p-6 text-center hover:shadow-md'
						>
							<Link
								to={`/doctors/${doctor.id}`}
								className='group mb-4 block text-center no-underline'
							>
								<div className='mb-4 inline-block'>
									<Avatar
										src={doctor.avatar}
										name={doctor.fullName}
										size={128}
										className='border-4 border-surface-container'
									/>
								</div>
								<h2 className='text-xl font-semibold text-text-dark group-hover:text-primary'>
									{doctor.fullName}
								</h2>
								<p className='mt-1 text-sm font-medium text-outline'>
									{doctor.specialization}
								</p>
								<span
									className={`mt-3 inline-block rounded-full px-4 py-1 text-xs font-medium ${badgeClass[doctor.department] || 'bg-surface-container text-on-surface-variant'}`}
								>
									{doctor.department}
								</span>
							</Link>
							<div className='mt-6 flex w-full flex-col gap-3 border-t border-surface-container pt-6'>
								<div className='flex items-center justify-between px-2'>
									<span className='text-xs font-medium text-on-surface-variant'>
										{doctor.availability}
									</span>
									<span
										className={`h-2 w-2 rounded-full ${doctor.status !== 'Active' ? 'bg-error' : doctor.availability === 'On Call' ? 'bg-tertiary' : 'bg-indicator-emerald'}`}
									/>
								</div>
								<div className='flex items-center justify-center gap-2 text-xs font-medium text-outline'>
									<Mail className='h-4 w-4' />
									<span className='truncate'>{doctor.contactInfo}</span>
								</div>
								<button className='w-full rounded-full bg-surface-container-low py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-white'>
									View Schedule
								</button>
								{isAdmin && (
									<div className='flex justify-center gap-2'>
										<button
											onClick={() => openEditForm(doctor)}
											className='rounded-full bg-surface-container-low p-3 text-outline hover:text-primary'
										>
											<Pencil className='h-4 w-4' />
										</button>
										<button
											onClick={() => handleDelete(doctor)}
											className='rounded-full bg-error-container/60 p-3 text-error'
										>
											<Trash2 className='h-4 w-4' />
										</button>
									</div>
								)}
							</div>
						</article>
					))}
				</section>
			)}

			<section className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
				<div className='relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-widget-gradient-start to-widget-gradient-end p-8 text-white lg:col-span-2'>
					<div className='relative z-10'>
						<h2 className='text-3xl font-semibold tracking-[-0.01em]'>
							Advanced Medical Analytics
						</h2>
						<p className='mt-2 max-w-md text-base text-white/90'>
							Access real-time patient flow data and clinical team availability
							directly from your specialist dashboard.
						</p>
						<button className='mt-6 rounded-full border border-white/30 bg-white/20 px-6 py-2 text-sm font-semibold backdrop-blur-md hover:bg-white hover:text-primary'>
							Explore Insights
						</button>
					</div>
					<div className='absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl' />
					<div className='relative z-10 mt-8 hidden max-w-xs rounded-2xl border border-white/20 bg-white/20 p-4 backdrop-blur-md md:flex md:items-center md:gap-4'>
						<TrendingUp className='h-6 w-6' />
						<div>
							<p className='text-xs font-medium text-white/80'>Efficiency</p>
							<p className='text-xl font-semibold'>+12.4%</p>
						</div>
					</div>
				</div>

				<div className='surface-card flex flex-col justify-between p-6'>
					<div>
						<div className='mb-4 flex items-center justify-between'>
							<h3 className='text-sm font-semibold text-on-surface-variant'>
								Team Status
							</h3>
							<MoreHorizontal className='h-5 w-5 text-outline' />
						</div>
						<div className='space-y-4'>
							<div className='flex items-center gap-4'>
								<div className='flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-indicator-emerald'>
									<CheckCircle2 className='h-5 w-5' />
								</div>
								<div>
									<p className='text-sm font-semibold text-text-dark'>
										{activeDoctors} Active
									</p>
									<p className='text-xs font-medium text-on-surface-variant'>
										Doctors on shift
									</p>
								</div>
							</div>
							<div className='flex items-center gap-4'>
								<div className='flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600'>
									<Clock className='h-5 w-5' />
								</div>
								<div>
									<p className='text-sm font-semibold text-text-dark'>
										3 On Call
									</p>
									<p className='text-xs font-medium text-on-surface-variant'>
										Emergency ready
									</p>
								</div>
							</div>
						</div>
					</div>
					<div className='mt-8'>
						<div className='h-2 w-full overflow-hidden rounded-full bg-surface-container'>
							<div className='h-full w-[75%] rounded-full bg-primary' />
						</div>
						<div className='mt-2 flex justify-between text-xs font-medium text-on-surface-variant'>
							<span>Daily Capacity</span>
							<span>75%</span>
						</div>
					</div>
				</div>
			</section>

			{formOpen && (
				<div className='fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-sm'>
					<form
						onSubmit={handleSubmit}
						className='w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-sm'
					>
						<h2 className='text-2xl font-bold text-text-dark'>
							{editingDoctor ? 'Edit Doctor' : 'Add Doctor'}
						</h2>
						<div className='mt-6 grid gap-4 sm:grid-cols-2'>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Full name
								</label>
								<input
									className='pill-input rounded-2xl'
									value={form.fullName}
									onChange={e => setForm({ ...form, fullName: e.target.value })}
									required
								/>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Specialization
								</label>
								<input
									className='pill-input rounded-2xl'
									value={form.specialization}
									onChange={e =>
										setForm({ ...form, specialization: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Department
								</label>
								<select
									className='pill-input rounded-2xl'
									value={form.department}
									onChange={e =>
										setForm({ ...form, department: e.target.value })
									}
								>
									{departments.map(department => (
										<option key={department}>{department}</option>
									))}
								</select>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Email/contact
								</label>
								<input
									className='pill-input rounded-2xl'
									value={form.contactInfo}
									onChange={e =>
										setForm({ ...form, contactInfo: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Availability
								</label>
								<select
									className='pill-input rounded-2xl'
									value={form.availability}
									onChange={e =>
										setForm({ ...form, availability: e.target.value })
									}
								>
									{availabilityOptions.map(option => (
										<option key={option}>{option}</option>
									))}
								</select>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>
									Experience
								</label>
								<input
									className='pill-input rounded-2xl'
									value={form.experience}
									onChange={e =>
										setForm({ ...form, experience: e.target.value })
									}
									placeholder='8 years'
								/>
							</div>
							<div>
								<label className='mb-1 block text-sm font-medium'>Status</label>
								<select
									className='pill-input rounded-2xl'
									value={form.status}
									onChange={e => setForm({ ...form, status: e.target.value })}
								>
									{doctorStatuses.map(status => (
										<option key={status}>{status}</option>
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
						<div className='mt-6 flex justify-end gap-3'>
							<button
								type='button'
								onClick={() => setFormOpen(false)}
								className='rounded-full bg-surface-container px-5 py-3 text-sm font-semibold text-on-surface-variant'
							>
								Cancel
							</button>
							<button className='rounded-full bg-tertiary px-5 py-3 text-sm font-semibold text-white'>
								Save
							</button>
						</div>
					</form>
				</div>
			)}

			{deleteTarget && (
				<div className='fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-sm'>
					<div className='w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-sm'>
						<h2 className='text-2xl font-bold text-text-dark'>Delete Doctor</h2>
						<p className='mt-2 text-sm text-on-surface-variant'>
							{deleteTarget.fullName} has{' '}
							{
								patients.filter(
									patient => patient.assignedDoctorId === deleteTarget.id,
								).length
							}{' '}
							assigned patients. Select a {deleteTarget.department} doctor to
							receive them before deletion.
						</p>
						<div className='mt-6'>
							<label className='mb-2 block text-sm font-semibold text-on-surface-variant'>
								Reassign patients to
							</label>
							<select
								className='pill-input w-full rounded-2xl'
								value={reassignTo}
								onChange={event => setReassignTo(event.target.value)}
							>
								<option value=''>Select replacement doctor</option>
								{doctors
									.filter(
										doctor =>
											doctor.id !== deleteTarget.id &&
											doctor.department === deleteTarget.department &&
											doctor.status !== 'On Leave',
									)
									.map(doctor => (
										<option key={doctor.id} value={doctor.id}>
											{doctor.fullName} - {doctor.specialization}
										</option>
									))}
							</select>
						</div>
						<div className='mt-6 flex justify-end gap-3'>
							<button
								type='button'
								onClick={() => setDeleteTarget(null)}
								className='rounded-full bg-surface-container px-5 py-3 text-sm font-semibold text-on-surface-variant'
							>
								Cancel
							</button>
							<button
								type='button'
								disabled={!reassignTo}
								onClick={confirmDelete}
								className='rounded-full bg-error px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50'
							>
								Delete and Transfer
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default DoctorList
