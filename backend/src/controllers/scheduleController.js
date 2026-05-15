import { schedules } from '../data/mockDb.js'

export const getSchedules = (req, res) => {
	res.json(schedules)
}

export default { getSchedules }
