import mongoose from "mongoose";

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: false,
    default: ''
  },
  // Video source type: 'firebase' or 'youtube'
  videoSource: {
    type: String,
    enum: ['firebase', 'youtube'],
    required: true,
    default: 'youtube'
  },
  // For YouTube: store video ID (e.g., 'dQw4w9WgXcQ')
  // For Firebase: store full Firebase Storage URL
  videoUrl: {
    type: String,
    required: true
  },
  // For Firebase only: store file path for deletion
  videoPath: {
    type: String,
    default: ''
  },
  // Thumbnail for video preview
  thumbnail: {
    type: String,
    default: ''
  },
  // Duration in minutes
  duration: {
    type: Number,
    default: 0
  },
  // Course reference
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  // Folder reference for nested folder structure
  folder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  // Subcategory name (from course's subcategories array)
  subcategory: {
    type: String,
    required: false,
    default: ''
  },
  // Order in course playlist
  order: {
    type: Number,
    default: 0
  },
  // Is this video free to watch?
  isFree: {
    type: Boolean,
    default: false
  },
  // View count
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Video = mongoose.model("Video", videoSchema);
export default Video;
