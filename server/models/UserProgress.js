import mongoose from 'mongoose';

/**
 * UserProgress Model
 * Tracks individual user's progress across courses, videos, notes, and tests
 */
const userProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  // Videos watched
  completedVideos: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    watchTime: {
      type: Number, // in seconds
      default: 0
    }
  }],
  // Notes read/completed
  completedNotes: [{
    note: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Note'
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Tests completed
  completedTests: [{
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test'
    },
    result: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Result'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    score: {
      type: Number,
      default: 0
    }
  }],
  // Last accessed content
  lastAccessedAt: {
    type: Date,
    default: Date.now
  },
  lastAccessedContent: {
    type: {
      type: String,
      enum: ['video', 'note', 'test', null],
      default: null
    },
    id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    }
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
userProgressSchema.index({ user: 1, course: 1 }, { unique: true });

// Virtual for total completed items count
userProgressSchema.virtual('totalCompleted').get(function() {
  return (
    (this.completedVideos?.length || 0) +
    (this.completedNotes?.length || 0) +
    (this.completedTests?.length || 0)
  );
});

// Static method to get or create progress
userProgressSchema.statics.getOrCreate = async function(userId, courseId) {
  let progress = await this.findOne({ user: userId, course: courseId });
  if (!progress) {
    progress = await this.create({ user: userId, course: courseId });
  }
  return progress;
};

// Method to mark video as completed
userProgressSchema.methods.markVideoCompleted = async function(videoId, watchTime = 0) {
  const existingIndex = this.completedVideos.findIndex(
    v => v.video.toString() === videoId.toString()
  );
  
  if (existingIndex === -1) {
    this.completedVideos.push({
      video: videoId,
      completedAt: new Date(),
      watchTime
    });
  } else {
    // Update watch time if already exists
    this.completedVideos[existingIndex].watchTime = watchTime;
  }
  
  this.lastAccessedAt = new Date();
  this.lastAccessedContent = { type: 'video', id: videoId };
  
  return this.save();
};

// Method to mark note as completed
userProgressSchema.methods.markNoteCompleted = async function(noteId) {
  const exists = this.completedNotes.some(
    n => n.note.toString() === noteId.toString()
  );
  
  if (!exists) {
    this.completedNotes.push({
      note: noteId,
      completedAt: new Date()
    });
  }
  
  this.lastAccessedAt = new Date();
  this.lastAccessedContent = { type: 'note', id: noteId };
  
  return this.save();
};

// Method to mark test as completed
userProgressSchema.methods.markTestCompleted = async function(testId, resultId, score) {
  const existingIndex = this.completedTests.findIndex(
    t => t.test.toString() === testId.toString()
  );
  
  if (existingIndex === -1) {
    this.completedTests.push({
      test: testId,
      result: resultId,
      completedAt: new Date(),
      score
    });
  } else {
    // Update with latest attempt
    this.completedTests[existingIndex] = {
      test: testId,
      result: resultId,
      completedAt: new Date(),
      score
    };
  }
  
  this.lastAccessedAt = new Date();
  this.lastAccessedContent = { type: 'test', id: testId };
  
  return this.save();
};

const UserProgress = mongoose.model('UserProgress', userProgressSchema);

export default UserProgress;
