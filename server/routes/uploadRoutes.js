import express from "express";
import { uploadImage, uploadVideo as uploadVideoMiddleware, uploadPDF } from "../middlewares/multer.js";
import { authMiddleware, adminMiddleware } from "../middlewares/authMiddleware.js";
import {
  getAllUploads,
  uploadThumbnail,
  uploadVideo,
  uploadDocument,
  deleteFile,
} from "../controllers/uploadController.js";

const router = express.Router();

// Get all uploads
router.get("/", authMiddleware, adminMiddleware, getAllUploads);

/**
 * @route   POST /api/upload/thumbnail
 * @desc    Upload thumbnail image to Firebase Storage
 * @access  Admin only
 */
router.post("/thumbnail", authMiddleware, adminMiddleware, uploadImage, uploadThumbnail);

/**
 * @route   POST /api/upload/video
 * @desc    Upload video file to Firebase Storage
 * @access  Admin only
 */
router.post("/video", authMiddleware, adminMiddleware, uploadVideoMiddleware, uploadVideo);

/**
 * @route   POST /api/upload/pdf
 * @desc    Upload PDF/document to Firebase Storage
 * @access  Admin only
 */
router.post("/pdf", authMiddleware, adminMiddleware, uploadPDF, uploadDocument);

/**
 * @route   DELETE /api/upload/delete
 * @desc    Delete file from Firebase Storage
 * @access  Admin only
 */
router.delete("/delete", authMiddleware, adminMiddleware, deleteFile);

export default router;
