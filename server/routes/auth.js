import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { cookieName, cookieOptions, issueSession, serializeUser } from '../config/session.js'
import { requireAuth, requireDatabase, requireSecret } from '../middleware/auth.js'
import { User } from '../models/index.js'

const router = Router()

router.post('/register', requireDatabase, requireSecret, async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Enter a name between 2 and 80 characters.' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ error: 'Enter a valid email address.' })
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' })
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ error: 'An account already exists for this email.' })
    }

    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })
    issueSession(res, user)
    return res.status(201).json({ user: serializeUser(user) })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account already exists for this email.' })
    }
    return next(error)
  }
})

router.post('/login', requireDatabase, requireSecret, async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''
    const user = await User.findOne({ email }).select('+passwordHash')

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'That email and password do not match.' })
    }

    issueSession(res, user)
    return res.json({ user: serializeUser(user) })
  } catch (error) {
    return next(error)
  }
})

router.get('/me', requireDatabase, requireSecret, requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      res.clearCookie(cookieName, cookieOptions)
      return res.status(401).json({ error: 'Please sign in again.' })
    }

    return res.json({ user: serializeUser(user) })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', (_req, res) => {
  res.clearCookie(cookieName, cookieOptions)
  res.json({ ok: true })
})

export default router
