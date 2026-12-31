import { Router } from 'express'
import auth from '../middleware/auth.js'
import { Letter } from '../models/index.js'
import { isEmail, toUTC } from '../utils/time.js'

const router = Router()
router.use(auth)

const isLocked = (l) => l.deliveryStatus !== 'draft' && l.scheduledAt > new Date()

// The only shape that leaves the server: locked content is never included
function view(l) {
  const locked = isLocked(l)
  return {
    id: l.id, title: l.title, category: l.category, status: l.deliveryStatus, locked,
    deliverOn: l.deliveryDate, deliveryTime: l.deliveryTime, timezone: l.timezone,
    scheduledAt: l.scheduledAt, emailSentAt: l.emailSentAt, recipientEmail: l.recipientEmail, createdOn: l.createdAt,
    ...(!locked && { body: l.content, reflection: l.reflection }),
  }
}

export function parse(b = {}) {
  const str = (v) => String(v ?? '').trim()
  const data = {
    title: str(b.title), content: String(b.body ?? ''), category: str(b.category),
    recipientEmail: str(b.recipientEmail), deliveryDate: str(b.deliverOn), deliveryTime: str(b.deliveryTime),
    timezone: str(b.timezone) || 'Asia/Kolkata',
    deliveryStatus: b.status === 'scheduled' ? 'scheduled' : 'draft',
  }
  const at = toUTC(data.deliveryDate, data.deliveryTime, data.timezone)
  data.scheduledAt = at
  const final = data.deliveryStatus === 'scheduled'
  let error
  if (!data.title) error = 'Give your letter a title.'
  else if (data.recipientEmail && !isEmail(data.recipientEmail)) error = 'Enter a valid recipient email.'
  else if (final && !data.recipientEmail) error = 'Add a recipient email.'
  else if (final && !data.content.trim()) error = 'Write something in your letter.'
  else if (final && !at) error = 'Choose a valid date, time and timezone.'
  else if (final && at <= new Date()) error = 'Choose a time in the future.'
  return { data, error }
}

// Caps how much mail one account can queue
const overLimit = async (req, data) => data.deliveryStatus === 'scheduled'
  && (await Letter.countDocuments({ userId: req.userId, deliveryStatus: 'scheduled' })) >= 25
const limitMsg = { error: 'You can have 25 scheduled letters at a time.' }

const missing = (res) => res.status(404).json({ error: 'Letter not found.' })
const mine = (req) => ({ _id: req.params.id, userId: req.userId })

router.get('/', async (req, res) => res.json((await Letter.find({ userId: req.userId })).map(view)))
router.get('/:id', async (req, res) => {
  const l = await Letter.findOne(mine(req))
  l ? res.json(view(l)) : missing(res)
})
router.post('/', async (req, res) => {
  const { data, error } = parse(req.body)
  if (error) return res.status(400).json({ error })
  if (await overLimit(req, data)) return res.status(429).json(limitMsg)
  res.status(201).json(view(await Letter.create({ ...data, userId: req.userId })))
})
router.put('/:id', async (req, res) => {
  const { data, error } = parse(req.body)
  if (error) return res.status(400).json({ error })
  if (await overLimit(req, data)) return res.status(429).json(limitMsg)
  const l = await Letter.findOneAndUpdate({ ...mine(req), deliveryStatus: 'draft' }, data, { returnDocument: 'after', runValidators: true })
  l ? res.json(view(l)) : missing(res)
})
router.patch('/:id/reflection', async (req, res) => {
  const l = await Letter.findOneAndUpdate(
    { ...mine(req), deliveryStatus: { $ne: 'draft' }, scheduledAt: { $lte: new Date() } },
    { reflection: String(req.body?.reflection ?? '') }, { returnDocument: 'after', runValidators: true })
  l ? res.json(view(l)) : missing(res)
})
router.post('/:id/retry', async (req, res) => {
  const l = await Letter.findOneAndUpdate({ ...mine(req), deliveryStatus: 'failed' },
    { deliveryStatus: 'scheduled', emailAttempts: 0, retryAfter: new Date(0) }, { returnDocument: 'after' })
  l ? res.json(view(l)) : missing(res)
})
router.delete('/:id', async (req, res) => {
  (await Letter.findOneAndDelete(mine(req))) ? res.status(204).end() : missing(res)
})
export default router
