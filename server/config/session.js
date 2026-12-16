import jwt from 'jsonwebtoken'

const isProduction = process.env.NODE_ENV === 'production'

export const cookieName = 'quizly_session'
export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

export function issueSession(res, user) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  })
  res.cookie(cookieName, token, cookieOptions)
}

export function serializeUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email }
}
