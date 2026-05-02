import express from 'express';
import Course from '../models/Course.js';
import User from '../models/User.js';
import Video from '../models/Video.js';
import Note from '../models/Note.js';
import Test from '../models/Test.js';
import UserProgress from '../models/UserProgress.js';
import { authMiddleware, adminMiddleware, optionalAuthMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let filter = {};
    
    if (category && category !== 'all') {
      filter.category = category;
    }

    const courses = await Course.find(filter)
      .populate('category', 'name description color icon')
      .sort({ createdAt: -1 });
    
    // Add video and note counts to each course
    const coursesWithCounts = await Promise.all(
      courses.map(async (course) => {
        const videoCount = await Video.countDocuments({ course: course._id });
        const noteCount = await Note.countDocuments({ course: course._id });
        
        return {
          ...course.toObject(),
          videoCount,
          noteCount
        };
      })
    );
    
    res.json(coursesWithCounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's enrolled courses with real progress data
router.get('/enrolled', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('enrolledCourses');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const enrolledCourses = user.enrolledCourses || [];
    
    // Get real progress data for each course
    const coursesWithProgress = await Promise.all(
      enrolledCourses.map(async (course) => {
        // Get actual content counts for this course
        const [videoCount, noteCount, testCount, userProgress] = await Promise.all([
          Video.countDocuments({ course: course._id }),
          Note.countDocuments({ course: course._id }),
          Test.countDocuments({ course: course._id }),
          UserProgress.findOne({ user: req.user.id, course: course._id })
        ]);
        
        const totalContent = videoCount + noteCount + testCount;
        
        // Calculate completed content from user progress
        const completedVideos = userProgress?.completedVideos?.length || 0;
        const completedNotes = userProgress?.completedNotes?.length || 0;
        const completedTests = userProgress?.completedTests?.length || 0;
        const completedContent = completedVideos + completedNotes + completedTests;
        
        // Calculate progress percentage (0 if no content)
        const progress = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;
        
        return {
          ...course.toObject(),
          // Real content counts
          videoCount,
          noteCount,
          testCount,
          totalLessons: totalContent,
          // Real progress data
          completedLessons: completedContent,
          completedVideos,
          completedNotes,
          completedTests,
          progress,
          // Last accessed info
          lastAccessedAt: userProgress?.lastAccessedAt || null
        };
      })
    );

    res.json({ 
      success: true, 
      data: coursesWithProgress 
    });
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single course
router.get('/:id', optionalAuthMiddleware, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('category', 'name description color icon');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Add video and note counts
    const videoCount = await Video.countDocuments({ course: course._id });
    const noteCount = await Note.countDocuments({ course: course._id });
    
    // Check enrollment status if user is authenticated
    let isEnrolled = false;
    if (req.user) {
      // User enrolledCourses contains ObjectIds - compare as strings
      isEnrolled = req.user.enrolledCourses.some(
        enrolledId => enrolledId.toString() === course._id.toString()
      );
    }
    
    res.json({
      ...course.toObject(),
      videoCount,
      noteCount,
      isEnrolled
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Enroll in course (Free courses or after payment)
router.post('/:id/enroll', authMiddleware, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('category', 'name description color icon');
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if course is free
    if (!course.isFree) {
      return res.status(400).json({ 
        success: false, 
        message: 'This course requires payment. Please complete the payment first.' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if already enrolled
    if (user.enrolledCourses.includes(course._id)) {
      return res.status(400).json({ 
        success: false, 
        message: 'You are already enrolled in this course' 
      });
    }

    // Enroll user
    user.enrolledCourses.push(course._id);
    await user.save();

    res.json({ 
      success: true, 
      message: 'Successfully enrolled in the course',
      data: course 
    });
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Create course (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: 'Error creating course', error: error.message });
  }
});

// Update course (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    res.status(400).json({ message: 'Error updating course', error: error.message });
  }
});

// Delete course (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============ PROGRESS TRACKING ENDPOINTS ============

// Get user's progress for a specific course
router.get('/:id/progress', authMiddleware, async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Get content counts
    const [videoCount, noteCount, testCount] = await Promise.all([
      Video.countDocuments({ course: courseId }),
      Note.countDocuments({ course: courseId }),
      Test.countDocuments({ course: courseId })
    ]);

    const totalContent = videoCount + noteCount + testCount;

    // Get user progress
    const userProgress = await UserProgress.findOne({ user: userId, course: courseId });
    
    const completedVideos = userProgress?.completedVideos?.length || 0;
    const completedNotes = userProgress?.completedNotes?.length || 0;
    const completedTests = userProgress?.completedTests?.length || 0;
    const completedContent = completedVideos + completedNotes + completedTests;

    const progress = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;

    res.json({
      success: true,
      data: {
        courseId,
        totalContent,
        videoCount,
        noteCount,
        testCount,
        completedContent,
        completedVideos,
        completedNotes,
        completedTests,
        progress,
        completedVideoIds: userProgress?.completedVideos?.map(v => v.video) || [],
        completedNoteIds: userProgress?.completedNotes?.map(n => n.note) || [],
        completedTestIds: userProgress?.completedTests?.map(t => t.test) || [],
        lastAccessedAt: userProgress?.lastAccessedAt || null
      }
    });
  } catch (error) {
    console.error('Error fetching course progress:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Mark video as completed
router.post('/:id/progress/video/:videoId', authMiddleware, async (req, res) => {
  try {
    const { id: courseId, videoId } = req.params;
    const { watchTime } = req.body;
    const userId = req.user.id;

    // Verify video exists and belongs to course
    const video = await Video.findOne({ _id: videoId, course: courseId });
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found in this course' });
    }

    // Get or create user progress
    let progress = await UserProgress.getOrCreate(userId, courseId);
    await progress.markVideoCompleted(videoId, watchTime || 0);

    res.json({
      success: true,
      message: 'Video marked as completed',
      data: { videoId, completedAt: new Date() }
    });
  } catch (error) {
    console.error('Error marking video completed:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Mark note as completed
router.post('/:id/progress/note/:noteId', authMiddleware, async (req, res) => {
  try {
    const { id: courseId, noteId } = req.params;
    const userId = req.user.id;

    // Verify note exists and belongs to course
    const note = await Note.findOne({ _id: noteId, course: courseId });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found in this course' });
    }

    // Get or create user progress
    let progress = await UserProgress.getOrCreate(userId, courseId);
    await progress.markNoteCompleted(noteId);

    res.json({
      success: true,
      message: 'Note marked as completed',
      data: { noteId, completedAt: new Date() }
    });
  } catch (error) {
    console.error('Error marking note completed:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Mark test as completed (called after test submission)
router.post('/:id/progress/test/:testId', authMiddleware, async (req, res) => {
  try {
    const { id: courseId, testId } = req.params;
    const { resultId, score } = req.body;
    const userId = req.user.id;

    // Verify test exists and belongs to course
    const test = await Test.findOne({ _id: testId, course: courseId });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found in this course' });
    }

    // Get or create user progress
    let progress = await UserProgress.getOrCreate(userId, courseId);
    await progress.markTestCompleted(testId, resultId, score || 0);

    res.json({
      success: true,
      message: 'Test marked as completed',
      data: { testId, resultId, score, completedAt: new Date() }
    });
  } catch (error) {
    console.error('Error marking test completed:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

export default router;