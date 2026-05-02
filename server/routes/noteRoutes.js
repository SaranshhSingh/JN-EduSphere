import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  addNote,
  getCourseNotes,
  getNote,
  updateNote,
  deleteNote,
  getNotesByTopic,
  getCourseTopics,
  getAllUserNotes
} from '../controllers/noteController.js';

const router = express.Router();

/**
 * @route   GET /api/notes
 * @desc    Get all notes for user's enrolled courses
 * @access  Private (Student)
 */
router.get('/', authMiddleware, getAllUserNotes);

/**
 * @route   POST /api/notes
 * @desc    Add note to course
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, addNote);

/**
 * @route   GET /api/notes/course/:courseId
 * @desc    Get all notes for a course
 * @access  Private (Check enrollment)
 */
router.get('/course/:courseId', authMiddleware, getCourseNotes);

/**
 * @route   GET /api/notes/topics/:courseId
 * @desc    Get all topics for a course
 * @access  Public
 */
router.get('/topics/:courseId', getCourseTopics);

/**
 * @route   GET /api/notes/topic/:courseId/:topic
 * @desc    Get notes by topic
 * @access  Public (enrolled students)
 */
router.get('/topic/:courseId/:topic', getNotesByTopic);

/**
 * @route   GET /api/notes/:id
 * @desc    Get single note details
 * @access  Public (enrolled students)
 */
router.get('/:id', getNote);

/**
 * @route   PUT /api/notes/:id
 * @desc    Update note details
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, updateNote);

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete note
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteNote);

export default router;
