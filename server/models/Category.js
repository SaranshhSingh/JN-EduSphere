import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: '#10b981' // green-500
  },
  icon: {
    type: String,
    default: 'FolderOpen'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isDefault: {
    type: Boolean,
    default: false // Only 'General' should be default
  }
}, {
  timestamps: true
});

// Index for faster queries
categorySchema.index({ isActive: 1 });
categorySchema.index({ name: 1 });

const Category = mongoose.model('Category', categorySchema);

export default Category;
