import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  createTest,
  getAllTests,
  getTest,
  submitTest,
  updateTest,
  deleteTest,
  getTestLeaderboard
} from '../controllers/testController.js';

const router = express.Router();

/**
 * @route   POST /api/tests
 * @desc    Create new test
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, createTest);

/**
 * @route   GET /api/tests
 * @desc    Get all tests (with filters)
 * @access  Public
 */
router.get('/', getAllTests);

/**
 * @route   GET /api/tests/:id
 * @desc    Get single test details
 * @access  Public (enrolled students)
 */
router.get('/:id', authMiddleware, getTest);

/**
 * @route   POST /api/tests/:id/submit
 * @desc    Submit test and get result
 * @access  Student only
 */
router.post('/:id/submit', authMiddleware, submitTest);

/**
 * @route   GET /api/tests/:id/leaderboard
 * @desc    Get test leaderboard
 * @access  Public
 */
router.get('/:id/leaderboard', getTestLeaderboard);

/**
 * @route   PUT /api/tests/:id
 * @desc    Update test
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, updateTest);

/**
 * @route   DELETE /api/tests/:id
 * @desc    Delete test
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteTest);

export default router;
