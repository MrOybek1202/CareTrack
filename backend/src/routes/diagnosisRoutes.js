import express from 'express';
import { getDiagnoses, createDiagnosis, updateDiagnosis, deleteDiagnosis } from '../controllers/diagnosisController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getDiagnoses);
router.post('/', authenticate, authorize(['Admin', 'Clinician']), createDiagnosis);
router.put('/:id', authenticate, authorize(['Admin', 'Clinician']), updateDiagnosis);
router.delete('/:id', authenticate, authorize(['Admin']), deleteDiagnosis);

export default router;
