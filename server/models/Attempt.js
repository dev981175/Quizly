import mongoose from 'mongoose'

const attemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    answers: { type: [Number], default: [] },
  },
  { timestamps: true }
)

export const Attempt = mongoose.models.Attempt || mongoose.model('Attempt', attemptSchema)
