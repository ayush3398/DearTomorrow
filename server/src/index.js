import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import letterRoutes from './routes/letters.js'
import { deliverDue } from './jobs/deliver.js'
import { migrate } from './jobs/migrate.js'

for (const key of ['MONGODB_URI', 'JWT_SECRET', 'CRON_SECRET', 'CLIENT_URL'])
  if (!process.env[key]) throw new Error(`Missing environment variable ${key}`)

const app = express()
app.set('trust proxy', 1)
app.use(cors({ origin: process.env.CLIENT_URL }), express.json({ limit: '100kb' }))
app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/letters', letterRoutes)
app.post('/api/jobs/deliver', async (req, res) => {
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end()
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Email is not configured.' })
  res.json(await deliverDue())
})
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(404).json({ error: 'Not found.' })
  if (err.name === 'ValidationError') return res.status(400).json({ error: 'Something is too long or invalid.' })
  console.error(err)
  res.status(err.status || 500).json({ error: 'Something went wrong. Try again.' })
})

await mongoose.connect(process.env.MONGODB_URI)
await migrate()
// Catch-up on start and every minute while awake; the external cron covers sleeping hosts
if (process.env.RESEND_API_KEY) {
  const run = () => deliverDue().catch((e) => console.error(e.message))
  run()
  setInterval(run, 60_000)
}
app.listen(process.env.PORT || 4000, () => console.log('API ready'))
