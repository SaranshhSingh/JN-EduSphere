import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  getResult,
  getUserResults,
  getTestResults,
  deleteResult,
  getMyResults,
  getUserAnalytics,
  getAllResults
} from '../controllers/resultController.js';

const router = express.Router();

/**
 * @route   GET /api/results/all
 * @desc    Get all results (Admin only)
 * @access  Admin only
 */
router.get('/all', authMiddleware, adminMiddleware, getAllResults);

/**
 * @route   GET /api/results/my-results
 * @desc    Get my test results
 * @access  Student only
 */
router.get('/my-results', authMiddleware, getMyResults);

/**
 * @route   GET /api/results/analytics/:userId
 * @desc    Get user performance analytics
 * @access  Student (own) or Admin
 */
router.get('/analytics/:userId', authMiddleware, getUserAnalytics);

/**
 * @route   GET /api/results/user/:userId
 * @desc    Get all results for a user
 * @access  Student (own) or Admin
 */
router.get('/user/:userId', authMiddleware, getUserResults);

/**
 * @route   GET /api/results/test/:testId
 * @desc    Get all results for a test
 * @access  Admin only
 */
router.get('/test/:testId', authMiddleware, adminMiddleware, getTestResults);

/**
 * @route   GET /api/results/:id
 * @desc    Get single result details with answers
 * @access  Student (own) or Admin
 */
router.get('/:id', authMiddleware, getResult);

/**
 * @route   DELETE /api/results/:id
 * @desc    Delete result
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteResult);

export default router;
