import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import { uploadVideo } from '../middlewares/multer.js';
import {
  addVideo,
  getCourseVideos,
  getVideo,
  updateVideo,
  deleteVideo,
  addYouTubeVideoByUrl,
  getAllUserVideos
} from '../controllers/videoController.js';

const router = express.Router();

/**
 * @route   GET /api/videos
 * @desc    Get all videos for user's enrolled courses
 * @access  Private (Student)
 */
router.get('/', authMiddleware, getAllUserVideos);

/**
 * @route   POST /api/videos
 * @desc    Add video to course (Firebase upload)
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, uploadVideo, addVideo);

/**
 * @route   POST /api/videos/youtube-url
 * @desc    Add YouTube video by URL
 * @access  Admin only
 */
router.post('/youtube-url', authMiddleware, adminMiddleware, addYouTubeVideoByUrl);

/**
 * @route   GET /api/videos/course/:courseId
 * @desc    Get all videos for a course
 * @access  Private (Check enrollment)
 */
router.get('/course/:courseId', authMiddleware, getCourseVideos);

/**
 * @route   GET /api/videos/:id
 * @desc    Get single video details
 * @access  Public
 */
router.get('/:id', getVideo);

/**
 * @route   PUT /api/videos/:id
 * @desc    Update video details
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, updateVideo);

/**
 * @route   DELETE /api/videos/:id
 * @desc    Delete video
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteVideo);

export default router;
