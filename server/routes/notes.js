import { Router } from 'express'
import mongoose from 'mongoose'
import { requireAuth, requireDatabase, requireSecret } from '../middleware/auth.js'
import { StudyNote } from '../models/index.js'

const router = Router()
router.use(requireDatabase, requireSecret, requireAuth)

const allowedTags = new Set(['Quick thought', 'Key concept', 'Question', 'To revisit'])

function validNoteInput(body) {
  return (
    body &&
    typeof body.title === 'string' &&
    body.title.trim().length > 0 &&
    body.title.trim().length <= 120 &&
    typeof body.body === 'string' &&
    body.body.trim().length > 0 &&
    body.body.trim().length <= 3000 &&
    typeof body.tag === 'string' &&
    allowedTags.has(body.tag)
  )
}

router.get('/', async (req, res, next) => {
  try {
    const notes = await StudyNote.find({ userId: req.userId }).sort({ updatedAt: -1 }).limit(100)
    return res.json({ notes })
  } catch (error) {
    return next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    if (!validNoteInput(req.body)) {
      return res.status(400).json({ error: 'Add a title, note, and valid category to continue.' })
    }
    const count = await StudyNote.countDocuments({ userId: req.userId })
    if (count >= 100)
      return res.status(409).json({ error: 'Your notebook is full. Delete a note to add another.' })

    const note = await StudyNote.create({
      userId: req.userId,
      title: req.body.title.trim(),
      body: req.body.body.trim(),
      tag: req.body.tag,
    })
    return res.status(201).json({ note })
  } catch (error) {
    return next(error)
  }
})

router.patch('/:noteId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.noteId)) {
      return res.status(400).json({ error: 'Note ID is not valid.' })
    }
    if (!validNoteInput(req.body)) {
      return res.status(400).json({ error: 'Add a title, note, and valid category to continue.' })
    }
    const note = await StudyNote.findOneAndUpdate(
      { _id: req.params.noteId, userId: req.userId },
      { $set: { title: req.body.title.trim(), body: req.body.body.trim(), tag: req.body.tag } },
      { new: true, runValidators: true }
    )
    if (!note) return res.status(404).json({ error: 'That note could not be found.' })
    return res.json({ note })
  } catch (error) {
    return next(error)
  }
})

router.delete('/:noteId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.noteId)) {
      return res.status(400).json({ error: 'Note ID is not valid.' })
    }
    const note = await StudyNote.findOneAndDelete({ _id: req.params.noteId, userId: req.userId })
    if (!note) return res.status(404).json({ error: 'That note could not be found.' })
    return res.json({ deleted: true })
  } catch (error) {
    return next(error)
  }
})

export default router
