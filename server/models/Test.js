import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  },
  explanation: {
    type: String,
    default: ''
  },
  marks: {
    type: Number,
    default: 1
  }
});

// Marking scheme for customizable scoring
const markingSchemeSchema = new mongoose.Schema({
  // Marks awarded for each correct answer
  correctMarks: {
    type: Number,
    default: 1,
    min: 0
  },
  // Marks deducted for each wrong answer (negative marking)
  wrongMarks: {
    type: Number,
    default: 0,
    min: 0
  },
  // Marks for unattempted questions (usually 0)
  unattemptedMarks: {
    type: Number,
    default: 0
  }
}, { _id: false });

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: mongoose.Schema.Types.Mixed, // Mixed to support both old string and new ObjectId
    required: false
  },
  categoryName: {
    type: String,
    default: 'General'
  },
  // Subcategory reference (subject within category)
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subcategory',
    required: false
  },
  // Course reference (optional - can be standalone test series)
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  // Folder reference for nested folder structure
  folder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  // Test questions
  questions: [questionSchema],
  // Test duration in minutes
  duration: {
    type: Number,
    required: true,
    default: 60
  },
  // Customizable marking scheme
  markingScheme: {
    type: markingSchemeSchema,
    default: () => ({
      correctMarks: 1,
      wrongMarks: 0,
      unattemptedMarks: 0
    })
  },
  // Total marks
  totalMarks: {
    type: Number,
    required: true
  },
  // Passing marks
  passingMarks: {
    type: Number,
    required: true
  },
  // Price (0 for free tests)
  price: {
    type: Number,
    default: 0
  },
  isFree: {
    type: Boolean,
    default: true
  },
  // Test instructions
  instructions: {
    type: String,
    default: 'Read all questions carefully. Each question carries equal marks. There is no negative marking.'
  },
  // Is test active?
  isActive: {
    type: Boolean,
    default: true
  },
  // Attempt count
  attemptCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
testSchema.index({ category: 1, isActive: 1 });
testSchema.index({ course: 1 });
testSchema.index({ folder: 1 });
testSchema.index({ course: 1, folder: 1 });

const Test = mongoose.model('Test', testSchema);
export default Test;
