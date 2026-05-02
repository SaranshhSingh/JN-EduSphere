import express from 'express';
import { 
  getCategories, 
  getAllCategories,
  createCategory, 
  updateCategory, 
  deleteCategory 
} from '../controllers/categoryController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getCategories); // Get all active categories

// Admin routes
router.get('/all', authMiddleware, adminMiddleware, getAllCategories); // Get all categories including inactive
router.post('/', authMiddleware, adminMiddleware, createCategory); // Create new category
router.put('/:id', authMiddleware, adminMiddleware, updateCategory); // Update category
router.delete('/:id', authMiddleware, adminMiddleware, deleteCategory); // Delete category

export default router;
