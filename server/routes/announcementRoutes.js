import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  createAnnouncement,
  getAllAnnouncements,
  getStudentAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';

const router = express.Router();

// Get announcements for students (filtered by enrollment)
router.get('/student', authMiddleware, getStudentAnnouncements);

// Get all announcements (admin)
router.get('/', authMiddleware, getAllAnnouncements);

// Get single announcement
router.get('/:id', authMiddleware, getAnnouncementById);

// Create announcement (Admin only)
router.post('/', authMiddleware, adminMiddleware, createAnnouncement);

// Update announcement (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, updateAnnouncement);

// Delete announcement (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, deleteAnnouncement);

export default router;
