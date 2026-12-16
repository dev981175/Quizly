import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth, requireDatabase, requireSecret } from '../middleware/auth.js'
import { Quiz, User } from '../models/index.js'

const router = Router()
router.use(requireDatabase, requireSecret, requireAuth)

function toPublicQuiz(quiz) {
  const item = quiz.toObject()
  return {
    ...item,
    questions: item.questions.map(({ correctOption, ...question }) => question),
  }
}

router.get('/', async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('savedQuizIds')
    if (!user) return res.status(401).json({ error: 'Please sign in again.' })

    const quizzes = await Quiz.find({ _id: { $in: user.savedQuizIds } })
    const positions = new Map(user.savedQuizIds.map((id, index) => [String(id), index]))
    quizzes.sort(
      (first, second) => positions.get(String(first._id)) - positions.get(String(second._id))
    )

    return res.json({ quizzes: quizzes.map(toPublicQuiz) })
  } catch (error) {
    return next(error)
  }
})

router.put('/:quizId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.quizId)) {
      return res.status(400).json({ error: 'Quiz ID is not valid.' })
    }

    const quiz = await Quiz.findById(req.params.quizId)
    if (!quiz) return res.status(404).json({ error: 'That quiz could not be found.' })

    const result = await User.updateOne(
      { _id: req.userId },
      { $addToSet: { savedQuizIds: quiz._id } }
    )
    if (!result.matchedCount) return res.status(401).json({ error: 'Please sign in again.' })

    return res.json({ quiz: toPublicQuiz(quiz), saved: true })
  } catch (error) {
    return next(error)
  }
})

router.delete('/:quizId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.quizId)) {
      return res.status(400).json({ error: 'Quiz ID is not valid.' })
    }

    const result = await User.updateOne(
      { _id: req.userId },
      { $pull: { savedQuizIds: new mongoose.Types.ObjectId(req.params.quizId) } }
    )
    if (!result.matchedCount) return res.status(401).json({ error: 'Please sign in again.' })

    return res.json({ saved: false })
  } catch (error) {
    return next(error)
  }
})

export default router
