import express from 'express';
import { getPatients, getPatientById, createPatient, updatePatient, deletePatient } from '../controllers/patientController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getPatients);
router.get('/:id', authenticate, getPatientById);
router.post('/', authenticate, authorize(['Admin', 'Clinician', 'Receptionist']), createPatient);
router.put('/:id', authenticate, authorize(['Admin', 'Clinician']), updatePatient);
router.delete('/:id', authenticate, authorize(['Admin']), deletePatient);

export default router;
