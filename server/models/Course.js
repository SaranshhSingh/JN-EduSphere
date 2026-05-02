import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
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
  price: {
    type: Number,
    required: true,
    min: 0
  },
  thumbnail: {
    type: String,
    default: ''
  },
  isFree: {
    type: Boolean,
    default: false
  },
  instructor: {
    type: String,
    default: 'EduSphere Team'
  },
  duration: {
    type: String,
    default: '6 months'
  },
  published: {
    type: Boolean,
    default: false
  },
  enrolledStudents: {
    type: Number,
    default: 0
  },
  videoCount: {
    type: Number,
    default: 0
  },
  noteCount: {
    type: Number,
    default: 0
  },
  syllabus: {
    type: String,
    default: ''
  },
  requirements: {
    type: [String],
    default: []
  },
  whatYouWillLearn: {
    type: [String],
    default: []
  },
  subcategories: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

courseSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Course = mongoose.model('Course', courseSchema);

export default Course;