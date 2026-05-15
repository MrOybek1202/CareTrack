import express from 'express'
import {
	deleteAppointment,
	getAppointments,
	updateAppointment,
	createAppointment,
} from '../controllers/appointmentController.js'
import { protect } from '../middleware/authMiddleware.js'
import { allowRoles } from '../middleware/roleMiddleware.js'

const router = express.Router()

router.get('/', protect, getAppointments)
router.post('/', protect, allowRoles('admin', 'clinician', 'receptionist'), createAppointment)
router.put(
	'/:id',
	protect,
	allowRoles('admin', 'clinician', 'receptionist'),
	updateAppointment,
)
router.delete(
	'/:id',
	protect,
	allowRoles('admin', 'clinician', 'receptionist'),
	deleteAppointment,
)

export default router
