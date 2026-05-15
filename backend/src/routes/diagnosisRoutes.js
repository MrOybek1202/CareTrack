import express from 'express';
import {
  createDiagnosis,
  deleteDiagnosis,
  getDiagnosisById,
  getDiagnoses,
  updateDiagnosis
} from '../controllers/diagnosisController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, allowRoles('admin', 'clinician'), getDiagnoses);
router.get('/:id', protect, allowRoles('admin', 'clinician'), getDiagnosisById);
router.post('/', protect, allowRoles('admin', 'clinician'), createDiagnosis);
router.put('/:id', protect, allowRoles('admin', 'clinician'), updateDiagnosis);
router.delete('/:id', protect, allowRoles('admin', 'clinician'), deleteDiagnosis);

export default router;
