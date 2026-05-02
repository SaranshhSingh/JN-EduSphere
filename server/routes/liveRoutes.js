import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  createLiveClass,
  getAllLiveClasses,
  getCourseLiveClasses,
  getLiveClass,
  updateLiveClass,
  deleteLiveClass,
  syncYouTubeLiveStreams
} from '../controllers/liveController.js';

const router = express.Router();

/**
 * @route   POST /api/live
 * @desc    Create live class manually
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, createLiveClass);

/**
 * @route   GET /api/live/admin
 * @desc    Get all live classes (admin view)
 * @access  Admin only
 */
router.get('/admin', authMiddleware, adminMiddleware, getAllLiveClasses);

/**
 * @route   GET /api/live
 * @desc    Get all live classes (student view - filtered by enrollment)
 * @access  Private
 */
router.get('/', authMiddleware, getAllLiveClasses);

/**
 * @route   POST /api/live/sync
 * @desc    Auto-sync completed YouTube live streams
 * @access  Admin only
 */
router.post('/sync', authMiddleware, adminMiddleware, syncYouTubeLiveStreams);

/**
 * @route   GET /api/live/course/:courseId
/**
 * @route   GET /api/live/course/:courseId
 * @desc    Get all live classes for a course
 * @access  Private (Check enrollment)
 */
router.get('/course/:courseId', authMiddleware, getCourseLiveClasses);

/**
 * @route   GET /api/live/:id
 * @desc    Get single live class
 * @access  Public
 */
router.get('/:id', getLiveClass);

/**
 * @route   PUT /api/live/:id
 * @desc    Update live class
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, updateLiveClass);

/**
 * @route   DELETE /api/live/:id
 * @desc    Delete live class
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteLiveClass);

export default router;
