import dotenv from 'dotenv'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import { createServer as createViteServer } from 'vite'
import app from './app.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '../..')
const frontendDir = path.join(rootDir, 'frontend')
let currentPort = Number(process.env.PORT) || 3001

if (process.env.NODE_ENV === 'production') {
	const distPath = path.join(frontendDir, 'dist')
	app.use(express.static(distPath))
	app.get('*', (req, res) => {
 		res.sendFile(path.join(distPath, 'index.html'))
 	})
} else {
	// Disable Vite HMR websocket when embedding Vite as middleware
	// to avoid "Port ... is already in use" errors when another
	// dev server or tool has opened the HMR socket.
	const vite = await createViteServer({
		root: frontendDir,
		server: { middlewareMode: true, hmr: false },
		appType: 'spa',
	})

	app.use(vite.middlewares)
}

const startServer = async (portToTry, attempts = 0) => {
	try {
		await new Promise((resolve, reject) => {
			const server = app.listen(portToTry, '0.0.0.0')
			server.on('listening', () => resolve(server))
			server.on('error', err => reject(err))
		})

		console.log(`CareTrack Clinic running at http://localhost:${portToTry}`)
	} catch (err) {
		if (err && err.code === 'EADDRINUSE' && attempts < 5) {
			console.warn(`Port ${portToTry} in use, trying ${portToTry + 1}`)
			return startServer(portToTry + 1, attempts + 1)
		}

		console.error('Failed to start server:', err)
		process.exit(1)
	}
}

startServer(currentPort)
