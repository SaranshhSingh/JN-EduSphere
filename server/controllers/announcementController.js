import Announcement from '../models/Announcement.js';

// Create new announcement
export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, targetAudience, courseId, priority, expiresAt } = req.body;

    const announcement = new Announcement({
      title,
      message,
      targetAudience: targetAudience || 'all',
      courseId: targetAudience === 'course' ? courseId : null,
      priority: priority || 'normal',
      expiresAt: expiresAt || null,
      createdBy: req.user.id
    });

    await announcement.save();

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create announcement',
      error: error.message
    });
  }
};

// Get all announcements (admin)
export const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('courseId', 'title')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements',
      error: error.message
    });
  }
};

// Get announcements for students (filtered by enrollment and targetAudience)
export const getStudentAnnouncements = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    
    // Get user's enrolled courses
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(userId).select('enrolledCourses');
    const enrolledCourseIds = user?.enrolledCourses?.map(id => id.toString()) || [];

    // Build query for student-visible announcements
    const now = new Date();
    const query = {
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'students' },
        { 
          targetAudience: 'course',
          courseId: { $in: enrolledCourseIds }
        }
      ],
      // Filter out expired announcements
      $and: [
        {
          $or: [
            { expiresAt: null },
            { expiresAt: { $gt: now } }
          ]
        }
      ]
    };

    const announcements = await Announcement.find(query)
      .populate('courseId', 'title')
      .populate('createdBy', 'name')
      .sort({ priority: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements
    });
  } catch (error) {
    console.error('Get student announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements',
      error: error.message
    });
  }
};

// Get single announcement
export const getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('courseId', 'title')
      .populate('createdBy', 'name email');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.status(200).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcement',
      error: error.message
    });
  }
};

// Update announcement
export const updateAnnouncement = async (req, res) => {
  try {
    const { title, message, targetAudience, courseId, priority, expiresAt } = req.body;

    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        title,
        message,
        targetAudience,
        courseId: targetAudience === 'course' ? courseId : null,
        priority,
        expiresAt
      },
      { new: true, runValidators: true }
    );

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update announcement',
      error: error.message
    });
  }
};

// Delete announcement
export const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete announcement',
      error: error.message
    });
  }
};
