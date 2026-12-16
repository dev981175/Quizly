import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth, requireDatabase, requireSecret } from '../middleware/auth.js'
import { Attempt, Quiz } from '../models/index.js'

const router = Router()
router.use(requireDatabase, requireSecret, requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('quizId', 'title category')

    return res.json({
      attempts: attempts.map((attempt) => ({
        _id: attempt._id,
        quiz: attempt.quizId
          ? { title: attempt.quizId.title, category: attempt.quizId.category }
          : null,
        score: attempt.score,
        total: attempt.total,
        percentage: attempt.percentage,
        createdAt: attempt.createdAt,
      })),
    })
  } catch (error) {
    return next(error)
  }
})

router.get('/:attemptId/review', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.attemptId)) {
      return res.status(400).json({ error: 'Attempt ID is not valid.' })
    }

    const attempt = await Attempt.findOne({ _id: req.params.attemptId, userId: req.userId })
    if (!attempt) return res.status(404).json({ error: 'That quiz attempt could not be found.' })
    if (!attempt.answers?.length) {
      return res.status(409).json({ error: 'This older attempt does not have answers to review.' })
    }

    const quiz = await Quiz.findById(attempt.quizId).select('title questions')
    if (!quiz)
      return res.status(404).json({ error: 'The quiz for this attempt could not be found.' })

    return res.json({
      review: {
        attemptId: attempt._id,
        quizTitle: quiz.title,
        questions: quiz.questions.map((question, index) => ({
          prompt: question.prompt,
          options: question.options,
          selectedOption: attempt.answers[index],
          correctOption: question.correctOption,
          isCorrect: attempt.answers[index] === question.correctOption,
        })),
      },
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { quizId, answers } = req.body
    if (
      typeof quizId !== 'string' ||
      !mongoose.isValidObjectId(quizId) ||
      !Array.isArray(answers) ||
      answers.length > 100 ||
      answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 20)
    ) {
      return res.status(400).json({ error: 'Quiz answers are not valid.' })
    }

    const quiz = await Quiz.findById(quizId)
    if (!quiz) return res.status(404).json({ error: 'That quiz could not be found.' })
    if (answers.length !== quiz.questions.length) {
      return res.status(400).json({ error: 'Please answer every question before submitting.' })
    }
    if (answers.some((answer, index) => answer >= quiz.questions[index].options.length)) {
      return res.status(400).json({ error: 'One or more answer choices are not valid.' })
    }

    const score = answers.reduce(
      (total, answer, index) => total + Number(answer === quiz.questions[index].correctOption),
      0
    )
    const total = quiz.questions.length
    const attempt = await Attempt.create({
      userId: req.userId,
      quizId: quiz._id,
      score,
      total,
      percentage: Math.round((score / total) * 100),
      answers,
    })

    return res.status(201).json({
      attempt: {
        _id: attempt._id,
        quiz: { title: quiz.title, category: quiz.category },
        score,
        total,
        percentage: attempt.percentage,
        createdAt: attempt.createdAt,
      },
    })
  } catch (error) {
    return next(error)
  }
})

export default router
