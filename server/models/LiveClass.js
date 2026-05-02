import mongoose from 'mongoose';

const liveClassSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  // Course reference (optional)
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: false,
    default: null
  },
  // YouTube Live video ID or URL
  youtubeVideoId: {
    type: String,
    required: true
  },
  // Full YouTube URL
  youtubeUrl: {
    type: String,
    required: true
  },
  // Thumbnail from YouTube or custom
  thumbnail: {
    type: String,
    default: ''
  },
  // Scheduled start time
  scheduledStartTime: {
    type: Date,
    required: true
  },
  // Actual start time
  actualStartTime: {
    type: Date
  },
  // End time
  endTime: {
    type: Date
  },
  // Duration in minutes
  duration: {
    type: Number,
    default: 60
  },
  // Live class status
  status: {
    type: String,
    enum: ['scheduled', 'live', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  // Instructor name
  instructor: {
    type: String,
    default: 'EduSphere Team'
  },
  // Is recording available?
  recordingAvailable: {
    type: Boolean,
    default: false
  },
  // Recording URL (YouTube video after live ends)
  recordingUrl: {
    type: String,
    default: ''
  },
  // View count
  views: {
    type: Number,
    default: 0
  },
  // Attendee count
  attendees: {
    type: Number,
    default: 0
  },
  // Notifications sent?
  notificationSent: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
liveClassSchema.index({ course: 1, status: 1 });
liveClassSchema.index({ scheduledStartTime: 1 });
liveClassSchema.index({ status: 1, scheduledStartTime: 1 });

const LiveClass = mongoose.model('LiveClass', liveClassSchema);
export default LiveClass;
