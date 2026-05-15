import { appointments, schedules } from '../data/mockDb.js'

export const getAppointments = (req, res) => {
	res.json(appointments)
}

const generateId = (prefix = 'appointment') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export const createAppointment = (req, res) => {
	const { doctorId, patientId, date, time, status = 'Booked' } = req.body;

	if (!doctorId || !patientId || !date || !time) {
		return res.status(400).json({ message: 'Missing required fields' });
	}

	// find target schedule and slot
	const targetSchedule = schedules.find(s => s.doctorId === doctorId && s.date === date);
	const targetSlot = targetSchedule?.slots?.find(s => s.time === time);

	const conflict = appointments.some(item => item.doctorId === doctorId && item.date === date && item.time === time);

	if (!targetSlot || (targetSlot.patientId && targetSlot.patientId !== patientId) || conflict) {
		return res.status(409).json({ message: 'Selected appointment slot is not available' });
	}

	// assign slot and create appointment
	targetSlot.patientId = patientId;
	const appointment = {
		id: generateId('appointment'),
		doctorId,
		patientId,
		date,
		time,
		status,
	};
	appointments.push(appointment);

	res.status(201).json(appointment);
}

const clearPatientFromSchedules = patientId => {
	schedules.forEach(schedule => {
		schedule.slots.forEach(slot => {
			if (slot.patientId === patientId) {
				slot.patientId = null
			}
		})
	})
}

export const updateAppointment = (req, res) => {
	const appointment = appointments.find(item => item.id === req.params.id)

	if (!appointment) {
		return res.status(404).json({ message: 'Appointment not found' })
	}

	const doctorId = req.body.doctorId || appointment.doctorId
	const date = req.body.date || appointment.date
	const time = req.body.time || appointment.time
	const status = req.body.status || appointment.status || 'Booked'

	const targetSchedule = schedules.find(
		schedule => schedule.doctorId === doctorId && schedule.date === date,
	)
	const targetSlot = targetSchedule?.slots?.find(slot => slot.time === time)
	const conflict = appointments.some(
		item =>
			item.id !== appointment.id &&
			item.doctorId === doctorId &&
			item.date === date &&
			item.time === time,
	)

	if (
		(req.body.doctorId || req.body.date || req.body.time) &&
		(!targetSlot ||
			(targetSlot.patientId &&
				targetSlot.patientId !== appointment.patientId) ||
			conflict)
	) {
		return res
			.status(409)
			.json({ message: 'Selected appointment slot is not available' })
	}

	clearPatientFromSchedules(appointment.patientId)

	appointment.doctorId = doctorId
	appointment.date = date
	appointment.time = time
	appointment.status = status

	if (targetSlot) {
		targetSlot.patientId = appointment.patientId
	}

	res.json(appointment)
}

export const deleteAppointment = (req, res) => {
	const index = appointments.findIndex(item => item.id === req.params.id)

	if (index === -1) {
		return res.status(404).json({ message: 'Appointment not found' })
	}

	const [appointment] = appointments.splice(index, 1)
	clearPatientFromSchedules(appointment.patientId)
	res.json({ message: 'Appointment deleted successfully' })
}

export default { getAppointments, updateAppointment, deleteAppointment }
