import {
	appointments,
	diagnoses,
	doctors,
	patients,
	schedules,
} from '../data/mockDb.js'

const addDoctorInfo = patient => {
	const doctor = doctors.find(item => item.id === patient.assignedDoctorId)
	const patientDiagnoses = diagnoses.filter(
		diagnosis => diagnosis.patientId === patient.id,
	)
	const latestDiagnosis = patientDiagnoses[0] || null

	return {
		...patient,
		assignedDoctor: doctor || null,
		disease:
			latestDiagnosis?.description || patient.disease || 'General follow-up',
		diagnosisCount: patientDiagnoses.length,
	}
}

const removePatientFromSchedules = patientId => {
	schedules.forEach(schedule => {
		if (Array.isArray(schedule.slots)) {
			schedule.slots.forEach(slot => {
				if (slot.patientId === patientId) {
					slot.patientId = null
				}
			})
		}
	})
}

const removePatientAppointments = patientId => {
	for (let i = appointments.length - 1; i >= 0; i -= 1) {
		if (appointments[i].patientId === patientId) {
			appointments.splice(i, 1)
		}
	}
}

export const getPatients = (req, res) => {
	const search = req.query.search || ''
	const status = req.query.status || ''
	const normalizedSearch = search.trim().toLowerCase()

	const result = patients
		.map(addDoctorInfo)
		.filter(
			patient =>
				!status ||
				status === 'All' ||
				patient.status?.toLowerCase() === status.toLowerCase(),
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

	res.json(result)
}

export const getPatientById = (req, res) => {
	const patient = patients.find(item => item.id === req.params.id)

	if (!patient) {
		return res.status(404).json({ message: 'Patient not found' })
	}

	const assignedDoctor =
		doctors.find(doctor => doctor.id === patient.assignedDoctorId) || null
	const patientDiagnoses = diagnoses.filter(
		diagnosis => diagnosis.patientId === patient.id,
	)

	res.json({
		patient: addDoctorInfo(patient),
		assignedDoctor,
		diagnoses: patientDiagnoses,
	})
}

export const createPatient = (req, res) => {
	const {
		fullName,
		age,
		gender,
		phone,
		emergencyContact,
		assignedDoctorId,
		avatar,
		email,
		bloodGroup,
		allergies,
		address,
		status,
	} = req.body

	if (
		!fullName ||
		!age ||
		!gender ||
		!phone ||
		!emergencyContact ||
		!assignedDoctorId
	) {
		return res.status(400).json({ message: 'All patient fields are required' })
	}

	const doctorExists = doctors.some(doctor => doctor.id === assignedDoctorId)

	if (!doctorExists) {
		return res.status(400).json({ message: 'Assigned doctor does not exist' })
	}

	const patient = {
		id: Date.now().toString(),
		fullName,
		age: Number(age),
		gender,
		phone,
		email:
			email || `${fullName.toLowerCase().replaceAll(' ', '.')}@example.com`,
		bloodGroup: bloodGroup || 'O+',
		allergies: allergies || 'None reported',
		address: address || '',
		status: status || 'Active',
		disease: 'General follow-up',
		requiredDepartment:
			doctors.find(doctor => doctor.id === assignedDoctorId)?.department ||
			'General Medicine',
		emergencyContact,
		assignedDoctorId,
		avatar:
			avatar ||
			fullName
				.split(' ')
				.map(part => part[0])
				.join('')
				.slice(0, 2)
				.toUpperCase(),
	}

	patients.push(patient)
	res.status(201).json(addDoctorInfo(patient))
}

export const updatePatient = (req, res) => {
	const patient = patients.find(item => item.id === req.params.id)

	if (!patient) {
		return res.status(404).json({ message: 'Patient not found' })
	}

	if (req.body.assignedDoctorId) {
		const doctorExists = doctors.some(
			doctor => doctor.id === req.body.assignedDoctorId,
		)

		if (!doctorExists) {
			return res.status(400).json({ message: 'Assigned doctor does not exist' })
		}
	}

	patient.fullName = req.body.fullName || patient.fullName
	patient.age = req.body.age ? Number(req.body.age) : patient.age
	patient.gender = req.body.gender || patient.gender
	patient.phone = req.body.phone || patient.phone
	patient.email = req.body.email ?? patient.email
	patient.bloodGroup = req.body.bloodGroup ?? patient.bloodGroup
	patient.allergies = req.body.allergies ?? patient.allergies
	patient.address = req.body.address ?? patient.address
	patient.status = req.body.status ?? patient.status
	patient.emergencyContact =
		req.body.emergencyContact || patient.emergencyContact
	patient.assignedDoctorId =
		req.body.assignedDoctorId || patient.assignedDoctorId
	patient.requiredDepartment =
		doctors.find(doctor => doctor.id === patient.assignedDoctorId)
			?.department || patient.requiredDepartment
	patient.avatar = req.body.avatar || patient.avatar

	res.json(addDoctorInfo(patient))
}

export const deletePatient = (req, res) => {
	const index = patients.findIndex(item => item.id === req.params.id)

	if (index === -1) {
		return res.status(404).json({ message: 'Patient not found' })
	}

	for (let i = diagnoses.length - 1; i >= 0; i -= 1) {
		if (diagnoses[i].patientId === req.params.id) {
			diagnoses.splice(i, 1)
		}
	}

	removePatientAppointments(req.params.id)
	removePatientFromSchedules(req.params.id)

	patients.splice(index, 1)
	res.json({ message: 'Patient deleted successfully' })
}

export const transferPatient = (req, res) => {
	const patient = patients.find(item => item.id === req.params.id)

	if (!patient) {
		return res.status(404).json({ message: 'Patient not found' })
	}

	const { targetDoctorId, date, time } = req.body

	if (!targetDoctorId || !date || !time) {
		return res
			.status(400)
			.json({ message: 'targetDoctorId, date and time are required' })
	}

	const targetDoctor = doctors.find(d => d.id === targetDoctorId)

	if (!targetDoctor) {
		return res.status(400).json({ message: 'Target doctor does not exist' })
	}

	const currentDoctor = doctors.find(d => d.id === patient.assignedDoctorId)
	const requiredDepartment =
		patient.requiredDepartment || currentDoctor?.department

	if (requiredDepartment && targetDoctor.department !== requiredDepartment) {
		return res
			.status(400)
			.json({ message: `Target doctor must be in ${requiredDepartment}` })
	}

	// Prevent scheduling conflicts for target doctor
	const targetSchedule = schedules.find(
		s => s.doctorId === targetDoctorId && s.date === date,
	)
	const targetSlot = targetSchedule?.slots?.find(slot => slot.time === time)
	const conflict = appointments.some(
		a =>
			a.doctorId === targetDoctorId &&
			a.date === date &&
			a.time === time &&
			a.patientId !== patient.id,
	)

	if (!targetSlot || targetSlot.patientId || conflict) {
		return res
			.status(409)
			.json({ message: 'Scheduling conflict: selected slot is not available' })
	}

	removePatientAppointments(patient.id)
	removePatientFromSchedules(patient.id)

	// Assign to new doctor
	patient.assignedDoctorId = targetDoctorId
	patient.requiredDepartment = targetDoctor.department

	const appointment = {
		id: Date.now().toString(),
		doctorId: targetDoctorId,
		patientId: patient.id,
		date,
		time,
		status: 'Booked',
	}

	appointments.push(appointment)
	targetSlot.patientId = patient.id

	res.json({ patient: addDoctorInfo(patient), appointment })
}
