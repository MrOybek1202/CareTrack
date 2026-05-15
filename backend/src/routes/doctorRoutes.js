import express from 'express';
import {
  createDoctor,
  deleteDoctor,
  getDoctorById,
  getDoctors,
  updateDoctor
} from '../controllers/doctorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, getDoctors);
router.get('/:id', protect, getDoctorById);
router.post('/', protect, allowRoles('admin'), createDoctor);
router.put('/:id', protect, allowRoles('admin'), updateDoctor);
router.delete('/:id', protect, allowRoles('admin'), deleteDoctor);

export default router;
