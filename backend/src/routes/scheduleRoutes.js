import express from 'express'
import { getSchedules } from '../controllers/scheduleController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getSchedules)

export default router
