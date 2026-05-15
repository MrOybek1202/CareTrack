import {
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Pencil,
	Plus,
	Search,
	SlidersHorizontal,
	Stethoscope,
	Trash2,
	UsersRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

const emptyPatient = {
	fullName: '',
	age: '',
	gender: 'Female',
	phone: '',
	email: '',
	bloodGroup: '',
	allergies: '',
	address: '',
	status: 'Active',
	emergencyContact: '',
	assignedDoctorId: '',
	avatar: '',
}

const statuses = ['All', 'Active', 'Critical', 'Recovering', 'Discharged']

const PatientList = () => {
	const [search, setSearch] = useState('')
	const [statusFilter, setStatusFilter] = useState('All')
	const [formOpen, setFormOpen] = useState(false)
	const [editingPatient, setEditingPatient] = useState(null)
	const [form, setForm] = useState(emptyPatient)
	const { hasRole } = useAuth()
	const {
		patients,
		doctors,
		loading,
		createPatient,
		updatePatient,
		deletePatient,
	} = useApp()

	const canAdd = hasRole('admin', 'receptionist')
	const canEdit = hasRole('admin', 'clinician')
	const canDelete = hasRole('admin')

	const filteredPatients = useMemo(() => {
		const normalizedSearch = search.trim().toLowerCase()

		return patients
			.filter(
				patient => statusFilter === 'All' || patient.status === statusFilter,
			)
			.filter(patient => {
				if (!normalizedSearch) return true

				return [
					patient.fullName,
					patient.id,
					patient.email,
					patient.phone,
					patient.disease,
					patient.assignedDoctor?.fullName,
					patient.bloodGroup,
					patient.status,
				]
					.filter(Boolean)
					.some(value => String(value).toLowerCase().includes(normalizedSearch))
			})
	}, [patients, search, statusFilter])

	const openCreateForm = () => {
		setEditingPatient(null)
		setForm({ ...emptyPatient, assignedDoctorId: doctors[0]?.id || '' })
		setFormOpen(true)
	}

	const openEditForm = patient => {
		setEditingPatient(patient)
		setForm({
			fullName: patient.fullName,
			age: patient.age,
			gender: patient.gender,
			phone: patient.phone,
			email: patient.email || '',
			bloodGroup: patient.bloodGroup || '',
			allergies: patient.allergies || '',
			address: patient.address || '',
			status: patient.status || 'Active',
			emergencyContact: patient.emergencyContact,
			assignedDoctorId: patient.assignedDoctorId,
			avatar: patient.avatar,
		})
		setFormOpen(true)
	}

	const handleSubmit = async event => {
		event.preventDefault()

		if (editingPatient) {
			await updatePatient(editingPatient.id, form)
		} else {
			await createPatient(form)
		}

		setFormOpen(false)
	}

	const handleDelete = async patient => {
		if (!window.confirm(`Delete ${patient.fullName}?`)) return
		await deletePatient(patient.id)
	}

	return (
		<div className='space-y-10'>
			<section className='flex flex-col justify-between gap-4 md:flex-row md:items-center'>
				<div>
					<h1 className='text-3xl font-semibold tracking-[-0.01em] text-text-dark md:text-[32px] md:leading-10'>
						Patient Directory
					</h1>
					<p className='text-base text-on-surface-variant'>
						Manage and view all registered clinic patients
					</p>
				</div>
				{canAdd && (
					<button
						onClick={openCreateForm}
						className='flex items-center justify-center gap-2 rounded-full bg-tertiary-container px-8 py-3 text-sm font-semibold text-on-tertiary-container hover:shadow-lg active:scale-95'
					>
						<Plus className='h-5 w-5' />
						Register Patient
					</button>
				)}
			</section>

			<section className='surface-card p-6'>
				<div className='mb-8'>
					<div className='relative max-w-2xl'>
						<Search className='absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-primary' />
						<input
							value={search}
							onChange={event => setSearch(event.target.value)}
							className='pill-input w-full pl-14 pr-24'
							placeholder='Search name, ID, email, phone, disease, doctor, blood, status...'
						/>
						<div className='absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2'>
							<span className='hidden rounded bg-surface-container px-2 py-1 text-xs font-medium text-outline-variant md:block'>
								⌘ K
							</span>
							<button className='flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high'>
								<SlidersHorizontal className='h-5 w-5 text-outline' />
							</button>
						</div>
					</div>
				</div>
				<div className='mb-6 flex flex-wrap gap-2'>
					{statuses.map(status => (
						<button
							key={status}
							onClick={() => setStatusFilter(status)}
							className={`rounded-full px-4 py-2 text-sm font-semibold ${statusFilter === status ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}
						>
							{status}
						</button>
					))}
				</div>

				{loading ? (
					<p className='p-16 text-center font-semibold text-outline'>
						Loading patients...
					</p>
				) : filteredPatients.length === 0 ? (
					<p className='p-16 text-center font-semibold text-outline'>
						No patients found.
					</p>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full border-collapse text-left'>
							<thead>
								<tr className='border-b border-surface-container-high'>
									{[
										'Patient Info',
										'Age',
										'Assigned Doctor',
										'Last Visit',
										'Status',
										'',
									].map(heading => (
										<th
											key={heading}
											className='px-4 pb-4 text-sm font-semibold text-on-surface-variant'
										>
											{heading}
										</th>
									))}
								</tr>
							</thead>
							<tbody className='divide-y divide-surface-container-low'>
								{filteredPatients.map((patient, index) => (
									<tr
										key={patient.id}
										className='group hover:bg-surface-container-low'
									>
										<td className='px-4 py-4'>
											<Link
												to={`/patients/${patient.id}`}
												className='flex items-center gap-4'
											>
												<div>
													<Avatar
														src={patient.avatar}
														name={patient.fullName}
														size={48}
													/>
												</div>
												<div>
													<p className='text-xl font-semibold text-on-surface'>
														{patient.fullName}
													</p>
													<p className='text-xs font-medium text-on-surface-variant'>
														ID: {patient.id.toUpperCase()}
													</p>
												</div>
											</Link>
										</td>
										<td className='px-4 py-4 text-base text-on-surface'>
											{patient.age}
										</td>
										<td className='px-4 py-4'>
											<div className='flex items-center gap-2'>
												<Stethoscope className='h-5 w-5 text-primary' />
												<Link
													to='/doctors'
													className='text-base text-on-surface hover:text-primary'
												>
													{patient.assignedDoctor?.fullName || 'Unassigned'}
												</Link>
											</div>
										</td>
										<td className='px-4 py-4 text-base text-on-surface'>
											{index < 2 ? 'Today, 10:30 AM' : 'Oct 12, 2025'}
										</td>
										<td className='px-4 py-4'>
											<span
												className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
													patient.status === 'Critical'
														? 'bg-error-container/30 text-on-error-container'
														: patient.status === 'Discharged'
															? 'bg-surface-container-high text-on-surface-variant'
															: patient.status === 'Recovering'
																? 'bg-tertiary-container/40 text-on-tertiary-container'
																: 'bg-secondary-container/20 text-on-secondary-container'
												}`}
											>
												<span
													className={`mr-2 h-2 w-2 rounded-full ${patient.status === 'Critical' ? 'bg-error' : patient.status === 'Discharged' ? 'bg-outline' : 'bg-indicator-emerald'}`}
												/>
												{patient.status}
											</span>
										</td>
										<td className='px-4 py-4 text-right'>
											<div className='flex justify-end gap-2'>
												{canEdit && (
													<button
														onClick={() => openEditForm(patient)}
														className='flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high'
													>
														<Pencil className='h-4 w-4 text-outline' />
													</button>
												)}
												{canDelete && (
													<button
														onClick={() => handleDelete(patient)}
														className='flex h-10 w-10 items-center justify-center rounded-full hover:bg-error-container'
														title='Delete patient'
													>
														<Trash2 className='h-4 w-4 text-error' />
													</button>
												)}
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				<div className='mt-8 flex items-center justify-between border-t border-surface-container-low pt-6'>
					<p className='text-sm font-semibold text-on-surface-variant'>
						Showing 1 to {filteredPatients.length} of {patients.length} patients
					</p>
					<div className='flex items-center gap-2'>
						<button className='flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container'>
							<ChevronLeft className='h-5 w-5' />
						</button>
						<button className='flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white'>
							1
						</button>
						<button className='flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold hover:bg-surface-container'>
							2
						</button>
						<button className='flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container'>
							<ChevronRight className='h-5 w-5' />
						</button>
					</div>
				</div>
			</section>

			<section className='grid grid-cols-1 gap-6 md:grid-cols-3'>
				<div className='surface-card border border-white/50 p-6'>
					<div className='mb-4 flex items-center justify-between'>
						<UsersRound className='rounded-xl bg-primary/10 p-2 text-primary' />
						<span className='rounded bg-indicator-emerald/10 px-2 py-1 text-xs font-medium text-indicator-emerald'>
							+12%
						</span>
					</div>
					<p className='text-sm font-semibold uppercase tracking-wider text-on-surface-variant'>
						Total Patients
					</p>
					<h3 className='mt-1 text-3xl font-semibold text-text-dark'>
						{patients.length}
					</h3>
				</div>
				<div className='surface-card border border-white/50 p-6'>
					<div className='mb-4 flex items-center justify-between'>
						<CheckCircle2 className='rounded-xl bg-secondary/10 p-2 text-secondary' />
						<span className='rounded bg-indicator-emerald/10 px-2 py-1 text-xs font-medium text-indicator-emerald'>
							+5%
						</span>
					</div>
					<p className='text-sm font-semibold uppercase tracking-wider text-on-surface-variant'>
						Stable
					</p>
					<h3 className='mt-1 text-3xl font-semibold text-text-dark'>
						{patients.filter(patient => patient.status === 'Active').length}
					</h3>
				</div>
				<div className='relative overflow-hidden rounded-[2rem] bg-tertiary-container p-6 shadow-sm'>
					<div className='relative z-10'>
						<p className='text-sm font-semibold uppercase tracking-wider text-on-tertiary-container/80'>
							Active Consultations
						</p>
						<h3 className='mt-1 text-3xl font-semibold text-on-tertiary-container'>
							42
						</h3>
						<Link
							to='/doctors'
							className='mt-4 flex cursor-pointer items-center gap-2 text-base text-on-tertiary-container underline'
						>
							View Live Schedule <ChevronRight className='h-5 w-5' />
						</Link>
					</div>
					<div className='absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-3xl' />
				</div>
			</section>

			{formOpen && (
				<div className='fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-3 backdrop-blur-sm'>
					<form
						onSubmit={handleSubmit}
						className='flex max-h-[calc(100vh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl'
					>
						<div className='border-b border-surface-container px-5 py-4'>
							<h2 className='text-xl font-bold text-text-dark'>
								{editingPatient ? 'Edit Patient' : 'Register Patient'}
							</h2>
							<p className='text-xs font-medium text-on-surface-variant'>
								Front desk registration with doctor assignment and clinical
								status.
							</p>
						</div>
						<div className='grid gap-3 overflow-y-auto px-5 py-4 sm:grid-cols-2'>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Full name'
								value={form.fullName}
								onChange={e => setForm({ ...form, fullName: e.target.value })}
								required
							/>
							<input
								type='number'
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Age'
								value={form.age}
								onChange={e => setForm({ ...form, age: e.target.value })}
								required
							/>
							<select
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								value={form.gender}
								onChange={e => setForm({ ...form, gender: e.target.value })}
							>
								<option>Female</option>
								<option>Male</option>
								<option>Other</option>
							</select>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Phone'
								value={form.phone}
								onChange={e => setForm({ ...form, phone: e.target.value })}
								required
							/>
							<input
								type='email'
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Email'
								value={form.email}
								onChange={e => setForm({ ...form, email: e.target.value })}
							/>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Blood group'
								value={form.bloodGroup}
								onChange={e => setForm({ ...form, bloodGroup: e.target.value })}
							/>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Allergies'
								value={form.allergies}
								onChange={e => setForm({ ...form, allergies: e.target.value })}
							/>
							<select
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								value={form.status}
								onChange={e => setForm({ ...form, status: e.target.value })}
							>
								{statuses
									.filter(status => status !== 'All')
									.map(status => (
										<option key={status}>{status}</option>
									))}
							</select>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								placeholder='Emergency contact'
								value={form.emergencyContact}
								onChange={e =>
									setForm({ ...form, emergencyContact: e.target.value })
								}
								required
							/>
							<select
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm'
								value={form.assignedDoctorId}
								onChange={e =>
									setForm({ ...form, assignedDoctorId: e.target.value })
								}
								required
							>
								<option value=''>Select doctor</option>
								{doctors.map(doctor => (
									<option key={doctor.id} value={doctor.id}>
										{doctor.fullName}
									</option>
								))}
							</select>
							<input
								className='rounded-xl border border-outline-variant px-3 py-2 text-sm sm:col-span-2'
								placeholder='Address'
								value={form.address}
								onChange={e => setForm({ ...form, address: e.target.value })}
							/>
							<div className='sm:col-span-2'>
								<label className='mb-2 block text-sm font-medium text-on-surface-variant'>
									Avatar (jpg, png, webp, max 2MB)
								</label>
								<input
									type='file'
									accept='image/png,image/jpeg,image/webp'
									onChange={async e => {
										const file = e.target.files[0]
										if (!file) return
										const validTypes = ['image/png', 'image/jpeg', 'image/webp']
										const maxSize = 2 * 1024 * 1024 // 2MB
										if (!validTypes.includes(file.type)) {
											alert('Invalid file type')
											return
										}
										if (file.size > maxSize) {
											alert('File too large (max 2MB)')
											return
										}
										const dataUrl = await new Promise(res => {
											const reader = new FileReader()
											reader.onload = () => res(reader.result)
											reader.readAsDataURL(file)
										})
										setForm({ ...form, avatar: dataUrl })
									}}
								/>
								{form.avatar && (
									<div className='mt-2'>
										<Avatar src={form.avatar} name={form.fullName} size={48} />
									</div>
								)}
							</div>
						</div>
						<div className='flex justify-end gap-3 border-t border-surface-container px-5 py-3'>
							<button
								type='button'
								onClick={() => setFormOpen(false)}
								className='rounded-full bg-surface-container px-5 py-2 text-sm font-semibold text-on-surface-variant'
							>
								Cancel
							</button>
							<button className='rounded-full bg-tertiary px-5 py-2 text-sm font-semibold text-white'>
								Save
							</button>
						</div>
					</form>
				</div>
			)}
		</div>
	)
}

export default PatientList
