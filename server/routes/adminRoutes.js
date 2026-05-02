import express from 'express';
import { adminMiddleware, authMiddleware } from '../middlewares/authMiddleware.js';
import { createCourse, createVideo } from '../controllers/admin.js';
import { uploadFiles } from '../middlewares/multer.js';
const router  = express.Router();
router.post('/course/new',authMiddleware,adminMiddleware,uploadFiles,createCourse);
router.post('/course/:id',authMiddleware,adminMiddleware,uploadFiles,createVideo);
export default router;