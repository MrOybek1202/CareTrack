import { appointments, doctors, patients, schedules } from '../data/mockDb.js'

export const getDoctors = (req, res) => {
	const search = req.query.search || ''
	const normalizedSearch = search.trim().toLowerCase()

	const result = doctors
		.filter(doctor => {
			if (!normalizedSearch) return true

			return [
				doctor.fullName,
				doctor.specialization,
				doctor.department,
				doctor.contactInfo,
				doctor.availability,
				doctor.status,
			]
				.filter(Boolean)
				.some(value => String(value).toLowerCase().includes(normalizedSearch))
		})
		.map(doctor => ({
			...doctor,
			patientCount: patients.filter(
				patient => patient.assignedDoctorId === doctor.id,
			).length,
		}))

	res.json(result)
}

export const getDoctorById = (req, res) => {
	const doctor = doctors.find(item => item.id === req.params.id)

	if (!doctor) {
		return res.status(404).json({ message: 'Doctor not found' })
	}

	res.json({
		doctor,
		patients: patients.filter(
			patient => patient.assignedDoctorId === doctor.id,
		),
		schedules: schedules.filter(schedule => schedule.doctorId === doctor.id),
		appointments: appointments.filter(
			appointment => appointment.doctorId === doctor.id,
		),
	})
}

export const createDoctor = (req, res) => {
	const {
		fullName,
		specialization,
		department,
		contactInfo,
		avatar,
		availability,
		experience,
		status,
		phone,
	} = req.body

	if (!fullName || !specialization || !department || !contactInfo) {
		return res.status(400).json({ message: 'All doctor fields are required' })
	}

	const doctor = {
		id: Date.now().toString(),
		fullName,
		specialization,
		department,
		contactInfo,
		availability: availability || 'Available Today',
		experience: experience || '5 years',
		status: status || 'Active',
		phone: phone || '',
		avatar:
			avatar ||
			fullName
				.split(' ')
				.map(part => part[0])
				.join('')
				.slice(0, 2)
				.toUpperCase(),
	}

	doctors.push(doctor)
	res.status(201).json(doctor)
}

export const updateDoctor = (req, res) => {
	const doctor = doctors.find(item => item.id === req.params.id)

	if (!doctor) {
		return res.status(404).json({ message: 'Doctor not found' })
	}

	doctor.fullName = req.body.fullName || doctor.fullName
	doctor.specialization = req.body.specialization || doctor.specialization
	doctor.department = req.body.department || doctor.department
	doctor.contactInfo = req.body.contactInfo || doctor.contactInfo
	doctor.availability = req.body.availability ?? doctor.availability
	doctor.experience = req.body.experience ?? doctor.experience
	doctor.status = req.body.status ?? doctor.status
	doctor.phone = req.body.phone ?? doctor.phone
	doctor.avatar = req.body.avatar || doctor.avatar

	res.json(doctor)
}

export const deleteDoctor = (req, res) => {
	const index = doctors.findIndex(item => item.id === req.params.id)

	if (index === -1) {
		return res.status(404).json({ message: 'Doctor not found' })
	}

	const deletedDoctor = doctors[index]
	const hasPatients = patients.filter(
		patient => patient.assignedDoctorId === req.params.id,
	)

	const reassignTo = req.body && req.body.reassignTo

	if (hasPatients.length > 0) {
		if (!reassignTo) {
			return res
				.status(400)
				.json({
					message:
						'Doctor has assigned patients; provide reassignTo doctor id in body',
				})
		}

		const targetDoctor = doctors.find(d => d.id === reassignTo)

		if (!targetDoctor) {
			return res
				.status(400)
				.json({ message: 'Reassignment target doctor not found' })
		}

		if (targetDoctor.department !== deletedDoctor.department) {
			return res
				.status(400)
				.json({
					message: `Reassignment target must be in ${deletedDoctor.department}`,
				})
		}

		hasPatients.forEach(patient => {
			patient.assignedDoctorId = reassignTo
			patient.requiredDepartment = targetDoctor.department
		})

		schedules
			.filter(schedule => schedule.doctorId === req.params.id)
			.forEach(schedule => {
				schedule.slots.forEach(slot => {
					if (!slot.patientId) return

					const targetSchedule = schedules.find(
						item => item.doctorId === reassignTo && item.date === schedule.date,
					)
					const sameTimeSlot = targetSchedule?.slots?.find(
						candidate => candidate.time === slot.time && !candidate.patientId,
					)
					const fallbackSlot = targetSchedule?.slots?.find(
						candidate => !candidate.patientId,
					)
					const nextSlot = sameTimeSlot || fallbackSlot

					if (nextSlot) {
						nextSlot.patientId = slot.patientId
						const existingAppointment = appointments.find(
							appointment => appointment.patientId === slot.patientId,
						)

						if (existingAppointment) {
							existingAppointment.doctorId = reassignTo
							existingAppointment.date = targetSchedule.date
							existingAppointment.time = nextSlot.time
						} else {
							appointments.push({
								id: `appointment-${Date.now()}-${slot.patientId}`,
								doctorId: reassignTo,
								patientId: slot.patientId,
								date: targetSchedule.date,
								time: nextSlot.time,
								status: 'Booked',
							})
						}
					} else {
						for (let i = appointments.length - 1; i >= 0; i -= 1) {
							if (appointments[i].patientId === slot.patientId) {
								appointments.splice(i, 1)
							}
						}
					}

					slot.patientId = null
				})
			})

		for (let i = appointments.length - 1; i >= 0; i -= 1) {
			if (appointments[i].doctorId === req.params.id) {
				const targetSchedule = schedules.find(
					schedule =>
						schedule.doctorId === reassignTo &&
						schedule.date === appointments[i].date,
				)
				const openSlot =
					targetSchedule?.slots?.find(
						slot => slot.time === appointments[i].time && !slot.patientId,
					) || targetSchedule?.slots?.find(slot => !slot.patientId)

				if (openSlot) {
					openSlot.patientId = appointments[i].patientId
					appointments[i].doctorId = reassignTo
					appointments[i].time = openSlot.time
				} else {
					appointments.splice(i, 1)
				}
			}
		}
	}

	for (let i = schedules.length - 1; i >= 0; i -= 1) {
		if (schedules[i].doctorId === req.params.id) {
			schedules.splice(i, 1)
		}
	}

	doctors.splice(index, 1)
	res.json({ message: 'Doctor deleted successfully' })
}
