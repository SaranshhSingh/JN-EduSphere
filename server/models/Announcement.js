import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Announcement title is required'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Announcement message is required']
  },
  targetAudience: {
    type: String,
    enum: ['all', 'course'],
    default: 'all'
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    default: null
  },
  priority: {
    type: String,
    enum: ['normal', 'medium', 'high'],
    default: 'normal'
  },
  expiresAt: {
    type: Date,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for faster queries
announcementSchema.index({ createdAt: -1 });
announcementSchema.index({ targetAudience: 1, courseId: 1 });
announcementSchema.index({ expiresAt: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);

export default Announcement;
