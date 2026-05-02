import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import { getSettings, updateSettings } from '../controllers/settingsController.js';

const router = express.Router();

/**
 * @route   GET /api/settings
 * @desc    Get app settings (public for students, full for admin)
 * @access  Public
 */
router.get('/', authMiddleware, getSettings);

/**
 * @route   PUT /api/settings
 * @desc    Update app settings
 * @access  Admin only
 */
router.put('/', authMiddleware, adminMiddleware, updateSettings);

export default router;
