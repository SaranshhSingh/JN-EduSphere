import Note from '../models/Note.js';
import Course from '../models/Course.js';
import { deleteFromFirebase } from '../utils/firebaseStorage.js';

/**
 * Add note (PDF) to course
 * @route POST /api/notes
 * @access Admin only
 */
export const addNote = async (req, res) => {
  try {
    const { title, description, courseId, folderId, pdfUrl, pdfPath, topic, order, category, subcategory, isFree } = req.body;

    // Validate course only if courseId is provided
    if (courseId) {
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }
    }

    // Validate folder if provided
    if (folderId) {
      const Folder = (await import('../models/Folder.js')).default;
      const folder = await Folder.findById(folderId);
      if (!folder) {
        return res.status(404).json({
          success: false,
          message: 'Folder not found'
        });
      }
    }

    // Create note
    const noteData = {
      title,
      description,
      pdfUrl,
      pdfPath,
      topic: topic || 'General',
      order: order || 0,
      category: category || 'General',
      subcategory: subcategory || '',
      isFree: isFree !== undefined ? isFree : false
    };
    
    // Only include course if courseId is provided
    if (courseId) {
      noteData.course = courseId;
    }
    
    // Include folder if folderId is provided
    if (folderId) {
      noteData.folder = folderId;
    }
    
    const note = await Note.create(noteData);

    res.status(201).json({
      success: true,
      message: 'Note added successfully',
      note
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add note',
      error: error.message
    });
  }
};

/**
 * Get all notes for a course
 * @route GET /api/notes/course/:courseId
 * @access Private (Check enrollment)
 */
export const getCourseNotes = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { folderId, includeAll } = req.query;
    const userId = req.user?._id || req.user?.id;
    const userRole = req.user?.role;

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // For students, check if they are enrolled in the course
    if (userRole === 'student' && userId) {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(userId).select('enrolledCourses');
      const isEnrolled = user && user.enrolledCourses && user.enrolledCourses.some(cId => cId.toString() === courseId.toString());
      
      // Allow viewing if course is free
      if (!isEnrolled && !course.isFree) {
        return res.status(403).json({
          success: false,
          message: 'You must be enrolled in this course to access notes'
        });
      }
    }

    const filter = { course: courseId };
    
    // Filter by folder:
    // - includeAll=true: return all notes regardless of folder
    // - folderId provided: return notes in that specific folder
    // - rootOnly=true or no folderId: return only root-level notes (folder = null)
    if (includeAll === 'true') {
      // Return all notes for the course (no folder filter)
    } else if (folderId && folderId !== 'null' && folderId !== '') {
      filter.folder = folderId;
    } else {
      // Default: return only root-level notes
      filter.folder = null;
    }

    const notes = await Note.find(filter)
      .populate('folder', 'name path')
      .sort({ topic: 1, order: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    console.error('Get course notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notes',
      error: error.message
    });
  }
};

/**
 * Get single note details
 * @route GET /api/notes/:id
 * @access Public (enrolled students)
 */
export const getNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findById(id)
      .populate('course', 'title instructor')
      .populate('subcategory', 'name color icon')
      .select('-__v');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Increment download count
    note.downloads += 1;
    await note.save();

    res.status(200).json({
      success: true,
      data: note
    });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch note',
      error: error.message
    });
  }
};

/**
 * Update note details
 * @route PUT /api/notes/:id
 * @access Admin only
 */
export const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, topic, order, isActive, category } = req.body;

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Update fields
    if (title) note.title = title;
    if (description) note.description = description;
    if (topic) note.topic = topic;
    if (order !== undefined) note.order = order;
    if (isActive !== undefined) note.isActive = isActive;
    if (category) note.category = category;

    await note.save();

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      note
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update note',
      error: error.message
    });
  }
};

/**
 * Delete note
 * @route DELETE /api/notes/:id
 * @access Admin only
 */
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Delete PDF from Firebase Storage
    if (note.pdfPath) {
      try {
        await deleteFromFirebase(note.pdfPath);
      } catch (deleteError) {
        console.error('Firebase delete error:', deleteError);
        // Continue with deletion even if Firebase fails
      }
    }

    // Delete note from database
    await Note.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete note',
      error: error.message
    });
  }
};

/**
 * Get notes by topic
 * @route GET /api/notes/topic/:courseId/:topic
 * @access Public (enrolled students)
 */
export const getNotesByTopic = async (req, res) => {
  try {
    const { courseId, topic } = req.params;

    const notes = await Note.find({
      course: courseId,
      topic: topic,
      isActive: true
    })
      .sort({ order: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      count: notes.length,
      topic,
      data: notes
    });
  } catch (error) {
    console.error('Get notes by topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notes',
      error: error.message
    });
  }
};

/**
 * Get all topics for a course
 * @route GET /api/notes/topics/:courseId
 * @access Public
 */
export const getCourseTopics = async (req, res) => {
  try {
    const { courseId } = req.params;

    const topics = await Note.distinct('topic', { course: courseId, isActive: true });

    res.status(200).json({
      success: true,
      count: topics.length,
      data: topics
    });
  } catch (error) {
    console.error('Get course topics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch topics',
      error: error.message
    });
  }
};

/**
 * Get all notes for user's enrolled courses
 * For admin: returns all notes
 * For students: only enrolled course notes
 * @route GET /api/notes
 * @access Private (Student)
 */
export const getAllUserNotes = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const userRole = req.user.role;
    const { courseId, category, folderId } = req.query; // Get courseId, category, folderId from query params

    // If admin, return all notes (or filtered by courseId/category/folderId)
    if (userRole === 'admin') {
      const filter = {};
      if (courseId) filter.course = courseId;
      if (category) filter.category = category;
      if (folderId === 'null' || folderId === '') {
        filter.folder = null;
      } else if (folderId) {
        filter.folder = folderId;
      }
      
      const notes = await Note.find(filter)
        .populate('course', 'title thumbnail')
        .populate('folder', 'name path')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: notes.length,
        data: notes
      });
    }

    // Find user and get enrolled courses
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(userId).select('enrolledCourses');

    if (!user || !user.enrolledCourses || user.enrolledCourses.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No enrolled courses found'
      });
    }

    // Get all notes from enrolled courses with optional category filter
    const filter = { course: { $in: user.enrolledCourses } };
    if (category) filter.category = category;
    if (folderId === 'null' || folderId === '') {
      filter.folder = null;
    } else if (folderId) {
      filter.folder = folderId;
    }
    
    const notes = await Note.find(filter)
      .populate('course', 'title thumbnail')
      .populate('folder', 'name path')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    console.error('Get user notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notes',
      error: error.message
    });
  }
};

