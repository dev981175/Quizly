import dotenv from 'dotenv'

dotenv.config({ path: ['.env.development.local', '.env'] })

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import mongoose from 'mongoose'
import { createServer as createViteServer } from 'vite'
import { seedQuizzes } from './db/seedQuizzes.js'
import attemptRoutes from './routes/attempts.js'
import authRoutes from './routes/auth.js'
import quizRoutes from './routes/quizzes.js'
import savedQuizRoutes from './routes/saved-quizzes.js'
import noteRoutes from './routes/notes.js'

const app = express()
const port = Number(process.env.PORT || 3000)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const isProduction = process.env.NODE_ENV === 'production'

app.disable('x-powered-by')
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
})
app.use(express.json({ limit: '32kb' }))
app.use(cookieParser())

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})
app.use('/api/auth', authRoutes)
app.use('/api/quizzes', quizRoutes)
app.use('/api/attempts', attemptRoutes)
app.use('/api/saved-quizzes', savedQuizRoutes)
app.use('/api/notes', noteRoutes)
app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }))
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' })
  }

  console.error('Request failed:', error.message)
  return res.status(500).json({ error: 'The request could not be completed. Please try again.' })
})

if (isProduction) {
  app.use(express.static(path.join(root, 'dist'), { index: false }))
  app.get('*path', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')))
} else {
  const vite = await createViteServer({
    root,
    server: { middlewareMode: true, hmr: { server: undefined } },
    appType: 'spa',
  })
  app.use(vite.middlewares)
}

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .then(async () => {
      console.log('MongoDB connected')
      await seedQuizzes()
    })
    .catch((error) => console.error('MongoDB connection failed:', error.message))
} else {
  console.warn(
    'MongoDB is not configured yet. Add MONGODB_URI to enable accounts and saved quiz attempts.'
  )
}

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Quizly is running on http://localhost:${port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => mongoose.disconnect().finally(() => process.exit(0))))
}
