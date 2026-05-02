import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  // Parent folder for nested structure (null = root folder)
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  // Course this folder belongs to
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  // Type of content this folder contains
  contentType: {
    type: String,
    enum: ['notes', 'videos', 'tests', 'mixed'],
    default: 'mixed'
  },
  // Order within parent folder
  order: {
    type: Number,
    default: 0
  },
  // Color for folder icon (optional)
  color: {
    type: String,
    default: '#3b82f6'
  },
  // Icon name (optional)
  icon: {
    type: String,
    default: 'Folder'
  },
  // Is folder visible to students
  isActive: {
    type: Boolean,
    default: true
  },
  // Path for quick lookup (e.g., "parent1/parent2/thisFolder")
  path: {
    type: String,
    default: ''
  },
  // Depth level (0 = root, 1 = first level, etc.)
  depth: {
    type: Number,
    default: 0
  },
  // Created by admin
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook to update path and depth
folderSchema.pre('save', async function(next) {
  this.updatedAt = Date.now();
  
  if (this.isModified('parent') || this.isNew) {
    if (this.parent) {
      const parentFolder = await this.constructor.findById(this.parent);
      if (parentFolder) {
        this.path = parentFolder.path ? `${parentFolder.path}/${this.name}` : this.name;
        this.depth = parentFolder.depth + 1;
      }
    } else {
      this.path = this.name;
      this.depth = 0;
    }
  }
  
  next();
});

// Virtual for children folders
folderSchema.virtual('children', {
  ref: 'Folder',
  localField: '_id',
  foreignField: 'parent'
});

// Virtual for notes in this folder
folderSchema.virtual('notes', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'folder'
});

// Virtual for videos in this folder
folderSchema.virtual('videos', {
  ref: 'Video',
  localField: '_id',
  foreignField: 'folder'
});

// Virtual for tests in this folder
folderSchema.virtual('tests', {
  ref: 'Test',
  localField: '_id',
  foreignField: 'folder'
});

// Indexes
folderSchema.index({ course: 1, parent: 1 });
folderSchema.index({ course: 1, contentType: 1 });
folderSchema.index({ path: 1 });

// Enable virtuals in JSON
folderSchema.set('toJSON', { virtuals: true });
folderSchema.set('toObject', { virtuals: true });

const Folder = mongoose.model('Folder', folderSchema);

export default Folder;
