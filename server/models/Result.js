import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  selectedAnswer: {
    type: Number,
    required: false,  // Not required - can be null for unanswered questions
    default: null
  },
  correctAnswer: {
    type: Number,
    required: true
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  marks: {
    type: Number,
    default: 0
  }
});

const resultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  // User's answers
  answers: [answerSchema],
  // Scores
  totalQuestions: {
    type: Number,
    required: true
  },
  attemptedQuestions: {
    type: Number,
    required: false,
    default: 0
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  wrongAnswers: {
    type: Number,
    required: true
  },
  unanswered: {
    type: Number,
    required: true
  },
  // Marks breakdown for transparent scoring
  positiveMarks: {
    type: Number,
    default: 0
  },
  negativeMarks: {
    type: Number,
    default: 0
  },
  // Marking scheme used (snapshot at time of test)
  markingSchemeUsed: {
    correctMarks: { type: Number, default: 1 },
    wrongMarks: { type: Number, default: 0 },
    unattemptedMarks: { type: Number, default: 0 }
  },
  // Marks
  marksObtained: {
    type: Number,
    required: true
  },
  totalMarks: {
    type: Number,
    required: true
  },
  // Maximum possible marks (based on marking scheme)
  maxPossibleMarks: {
    type: Number,
    required: false
  },
  percentage: {
    type: Number,
    required: true
  },
  // Pass/Fail
  passed: {
    type: Boolean,
    required: true
  },
  // Time taken in minutes
  timeTaken: {
    type: Number,
    required: true
  },
  // Test started and submitted time
  startedAt: {
    type: Date,
    required: true
  },
  submittedAt: {
    type: Date,
    required: true,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
resultSchema.index({ user: 1, test: 1 });
resultSchema.index({ test: 1 });
resultSchema.index({ user: 1, createdAt: -1 });

const Result = mongoose.model('Result', resultSchema);
export default Result;
