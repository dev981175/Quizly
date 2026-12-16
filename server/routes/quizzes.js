import { Router } from 'express'
import { requireDatabase } from '../middleware/auth.js'
import { Quiz } from '../models/index.js'

const router = Router()

function toPublicQuiz(quiz) {
  const item = quiz.toObject ? quiz.toObject() : quiz
  return {
    ...item,
    questions: item.questions.map(({ correctOption, ...question }) => question),
  }
}

router.get('/', requireDatabase, async (_req, res, next) => {
  try {
    const quizzes = await Quiz.find().sort({ category: 1, title: 1 })
    return res.json({ quizzes: quizzes.map(toPublicQuiz) })
  } catch (error) {
    return next(error)
  }
})

export default router
