import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  createFolder,
  getCourseFolders,
  getFolderTree,
  getFolder,
  updateFolder,
  deleteFolder,
  moveFolder,
  importFolder,
  getFolderBreadcrumb
} from '../controllers/folderController.js';

const router = express.Router();

/**
 * @route   POST /api/folders
 * @desc    Create a new folder
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, createFolder);

/**
 * @route   GET /api/folders/course/:courseId
 * @desc    Get all folders for a course
 * @access  Public
 */
router.get('/course/:courseId', getCourseFolders);

/**
 * @route   GET /api/folders/course/:courseId/tree
 * @desc    Get folder tree structure for a course
 * @access  Public
 */
router.get('/course/:courseId/tree', getFolderTree);

/**
 * @route   GET /api/folders/:id
 * @desc    Get single folder with contents
 * @access  Public
 */
router.get('/:id', getFolder);

/**
 * @route   GET /api/folders/:id/breadcrumb
 * @desc    Get folder breadcrumb path
 * @access  Public
 */
router.get('/:id/breadcrumb', getFolderBreadcrumb);

/**
 * @route   PUT /api/folders/:id
 * @desc    Update folder
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, updateFolder);

/**
 * @route   PUT /api/folders/:id/move
 * @desc    Move folder to new parent
 * @access  Admin only
 */
router.put('/:id/move', authMiddleware, adminMiddleware, moveFolder);

/**
 * @route   POST /api/folders/:id/import
 * @desc    Import/duplicate folder to another course
 * @access  Admin only
 */
router.post('/:id/import', authMiddleware, adminMiddleware, importFolder);

/**
 * @route   DELETE /api/folders/:id
 * @desc    Delete folder
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteFolder);

export default router;
