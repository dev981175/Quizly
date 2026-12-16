import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { cookieName, cookieOptions } from '../config/session.js'

export function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error:
        'Database is not connected yet. Add MONGODB_URI to the project environment and restart the server.',
    })
  }

  next()
}

export function requireSecret(_req, res, next) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({
      error:
        'Account access needs a JWT_SECRET of at least 32 characters in the project environment.',
    })
  }

  next()
}

export function requireAuth(req, res, next) {
  const token = req.cookies[cookieName]
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    req.userId = payload.sub
    next()
  } catch {
    res.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined })
    return res.status(401).json({ error: 'Your session expired. Please sign in again.' })
  }
}
