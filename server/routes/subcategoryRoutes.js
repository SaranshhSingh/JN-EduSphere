import express from 'express';
import Subcategory from '../models/Subcategory.js';
import Category from '../models/Category.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Get all subcategories (optionally filtered by category)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { categoryId } = req.query;
    
    let filter = { isActive: true };
    if (categoryId) {
      filter.category = categoryId;
    }

    const subcategories = await Subcategory.find(filter)
      .populate('category', 'name color icon')
      .populate('createdBy', 'name email')
      .sort({ category: 1, order: 1 });

    res.status(200).json({
      success: true,
      count: subcategories.length,
      data: subcategories
    });
  } catch (error) {
    console.error('Get subcategories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subcategories',
      error: error.message
    });
  }
});

// Get single subcategory
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id)
      .populate('category', 'name color icon')
      .populate('createdBy', 'name email');

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    res.status(200).json({
      success: true,
      data: subcategory
    });
  } catch (error) {
    console.error('Get subcategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subcategory',
      error: error.message
    });
  }
});

// Create subcategory (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, categoryId, color, icon, order } = req.body;

    // Validate category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if subcategory already exists in this category
    const existing = await Subcategory.findOne({ 
      category: categoryId, 
      name: name.trim() 
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory with this name already exists in this category'
      });
    }

    const subcategory = await Subcategory.create({
      name,
      description,
      category: categoryId,
      color,
      icon,
      order: order || 0,
      createdBy: req.user.id
    });

    const populatedSubcategory = await Subcategory.findById(subcategory._id)
      .populate('category', 'name color icon')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Subcategory created successfully',
      data: populatedSubcategory
    });
  } catch (error) {
    console.error('Create subcategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create subcategory',
      error: error.message
    });
  }
});

// Update subcategory (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, color, icon, order, isActive } = req.body;

    const subcategory = await Subcategory.findById(req.params.id);
    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Check for duplicate name in same category (if name is being changed)
    if (name && name !== subcategory.name) {
      const existing = await Subcategory.findOne({
        category: subcategory.category,
        name: name.trim(),
        _id: { $ne: req.params.id }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Subcategory with this name already exists in this category'
        });
      }
    }

    // Update fields
    if (name) subcategory.name = name;
    if (description !== undefined) subcategory.description = description;
    if (color) subcategory.color = color;
    if (icon) subcategory.icon = icon;
    if (order !== undefined) subcategory.order = order;
    if (isActive !== undefined) subcategory.isActive = isActive;

    await subcategory.save();

    const updatedSubcategory = await Subcategory.findById(subcategory._id)
      .populate('category', 'name color icon')
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Subcategory updated successfully',
      data: updatedSubcategory
    });
  } catch (error) {
    console.error('Update subcategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update subcategory',
      error: error.message
    });
  }
});

// Delete subcategory (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    await Subcategory.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Subcategory deleted successfully'
    });
  } catch (error) {
    console.error('Delete subcategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete subcategory',
      error: error.message
    });
  }
});

export default router;
