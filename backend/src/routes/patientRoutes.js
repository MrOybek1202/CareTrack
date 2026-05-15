import express from 'express'
import {
	createPatient,
	deletePatient,
	getPatientById,
	getPatients,
	transferPatient,
	updatePatient,
} from '../controllers/patientController.js'
import { protect } from '../middleware/authMiddleware.js'
import { allowRoles } from '../middleware/roleMiddleware.js'

const router = express.Router()

router.get('/', protect, getPatients)
router.get('/:id', protect, getPatientById)
router.post(
	'/',
	protect,
	allowRoles('admin', 'clinician', 'receptionist'),
	createPatient,
)
router.put('/:id', protect, allowRoles('admin', 'clinician'), updatePatient)
router.post('/:id/transfer', protect, allowRoles('admin'), transferPatient)
router.delete('/:id', protect, allowRoles('admin'), deletePatient)

export default router
