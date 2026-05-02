import mongoose from 'mongoose';

const subcategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  color: {
    type: String,
    default: '#3b82f6' // blue-500
  },
  icon: {
    type: String,
    default: 'BookOpen'
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Compound index for category + name uniqueness
subcategorySchema.index({ category: 1, name: 1 }, { unique: true });
subcategorySchema.index({ category: 1, isActive: 1 });
subcategorySchema.index({ category: 1, order: 1 });

const Subcategory = mongoose.model('Subcategory', subcategorySchema);

export default Subcategory;
