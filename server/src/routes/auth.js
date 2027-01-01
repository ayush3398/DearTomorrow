import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import { User } from '../models/index.js'
import auth from '../middleware/auth.js'

const router = Router()
router.use(rateLimit({ windowMs: 15 * 60_000, limit: 50 }))
const publicUser = (u) => ({ name: u.name, email: u.email })
const session = (u) => ({
  token: jwt.sign({ sub: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: publicUser(u),
})

router.post('/register', async (req, res) => {
  const name = String(req.body?.name ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  if (!name || name.length > 60 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || Buffer.byteLength(password) > 72)
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of 8 to 72 characters.' })
  if (await User.exists({ email })) return res.status(409).json({ error: 'That email is already registered.' })
  res.status(201).json(session(await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })))
})

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email ?? '').trim().toLowerCase() })
  if (!user || !(await bcrypt.compare(String(req.body?.password ?? ''), user.passwordHash)))
    return res.status(401).json({ error: 'Email or password is incorrect.' })
  res.json(session(user))
})

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId)
  user ? res.json(publicUser(user)) : res.status(401).json({ error: 'Account not found.' })
})
export default router
