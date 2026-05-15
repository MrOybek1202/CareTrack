import cors from 'cors'
import express from 'express'
import appointmentRoutes from './routes/appointmentRoutes.js'
import authRoutes from './routes/authRoutes.js'
import diagnosisRoutes from './routes/diagnosisRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import scheduleRoutes from './routes/scheduleRoutes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
	res.json({ status: 'ok', message: 'CareTrack Clinic API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/patients', patientRoutes)
app.use('/api/diagnoses', diagnosisRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/appointments', appointmentRoutes)

app.use('/api/*', (req, res) => {
	res.status(404).json({ message: 'API route not found' })
})

app.use((error, req, res, next) => {
	console.error(error)
	res.status(500).json({ message: 'Server error', error: error.message })
})

export default app
