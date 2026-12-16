import mongoose from 'mongoose'

const studyNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 3000 },
    tag: {
      type: String,
      enum: ['Quick thought', 'Key concept', 'Question', 'To revisit'],
      default: 'Quick thought',
    },
  },
  { timestamps: true }
)

studyNoteSchema.index({ userId: 1, updatedAt: -1 })

export const StudyNote = mongoose.models.StudyNote || mongoose.model('StudyNote', studyNoteSchema)
