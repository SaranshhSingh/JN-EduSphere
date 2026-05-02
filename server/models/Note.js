import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  // Course reference (optional - notes can be general or course-specific)
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: false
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
  // PDF file URL from Firebase Storage
  pdfUrl: {
    type: String,
    required: true
  },
  // Firebase Storage path for deletion (optional, defaults to pdfUrl)
  pdfPath: {
    type: String,
    required: false,
    default: ''
  },
  // Thumbnail/preview image
  thumbnail: {
    type: String,
    default: ''
  },
  // File size in bytes
  fileSize: {
    type: Number,
    default: 0
  },
  // Number of pages
  pageCount: {
    type: Number,
    default: 0
  },
  // Subject/topic
  subject: {
    type: String,
    default: ''
  },
  // Category for organizing notes
  category: {
    type: String,
    default: 'General',
    trim: true
    // No enum - categories are now dynamic from Category collection
  },
  // Is this note free to download?
  isFree: {
    type: Boolean,
    default: false
  },
  // Download count
  downloads: {
    type: Number,
    default: 0
  },
  // Order in course notes
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
noteSchema.index({ course: 1 });
noteSchema.index({ folder: 1 });
noteSchema.index({ isFree: 1 });
noteSchema.index({ category: 1 });
noteSchema.index({ course: 1, category: 1 });
noteSchema.index({ course: 1, folder: 1 });

const Note = mongoose.model('Note', noteSchema);
export default Note;
