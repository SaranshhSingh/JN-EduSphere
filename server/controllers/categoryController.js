import Category from '../models/Category.js';

/**
 * Get all active categories
 * @route GET /api/categories
 * @access Public
 */
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ isDefault: -1, name: 1 }) // Default categories first, then alphabetically
      .select('-__v');

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

/**
 * Get all categories (including inactive) - Admin only
 * @route GET /api/categories/all
 * @access Admin only
 */
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ isDefault: -1, name: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

/**
 * Create new category
 * @route POST /api/categories
 * @access Admin only
 */
export const createCategory = async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;

    // Check if category already exists
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description || '',
      color: color || '#10b981',
      icon: icon || 'FolderOpen',
      createdBy: req.user.id,
      isDefault: false
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
};

/**
 * Update category
 * @route PUT /api/categories/:id
 * @access Admin only
 */
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color, icon, isActive } = req.body;

    const category = await Category.findById(id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Prevent modifying default category's name
    if (category.isDefault && name && name !== category.name) {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify default category name'
      });
    }

    // Check if new name already exists (if name is being changed)
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: id }
      });

      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }
    }

    // Update fields
    if (name) category.name = name.trim();
    if (description !== undefined) category.description = description;
    if (color) category.color = color;
    if (icon) category.icon = icon;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    });
  }
};

/**
 * Delete category
 * @route DELETE /api/categories/:id
 * @access Admin only
 */
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Prevent deleting default category
    if (category.isDefault) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete default category'
      });
    }

    // Check if category is being used by any notes
    const Note = (await import('../models/Note.js')).default;
    const notesCount = await Note.countDocuments({ category: category.name });

    if (notesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. It is being used by ${notesCount} note(s). Please reassign those notes first.`
      });
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

/**
 * Initialize default categories
 * This should be called once during setup
 */
export const initializeDefaultCategories = async (adminId) => {
  try {
    const defaultCategory = await Category.findOne({ name: 'General' });
    
    if (!defaultCategory) {
      await Category.create({
        name: 'General',
        description: 'General study materials',
        color: '#10b981',
        icon: 'FolderOpen',
        isDefault: true,
        isActive: true,
        createdBy: adminId
      });
      console.log('Default "General" category created');
    }
  } catch (error) {
    console.error('Error initializing default categories:', error);
  }
};
