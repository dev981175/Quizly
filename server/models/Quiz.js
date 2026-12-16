import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, maxlength: 500 },
    options: { type: [String], required: true },
    correctOption: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true },
    category: {
      type: String,
      required: true,
      enum: ['React', 'REST APIs', 'Node.js', 'Express.js', 'AI Literacy'],
    },
    level: { type: String, required: true, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    durationMinutes: { type: Number, required: true, min: 1, max: 180 },
    questions: { type: [questionSchema], validate: (items) => items.length > 0 },
  },
  { timestamps: true }
)

export const Quiz = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema)
