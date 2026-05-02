import LiveClass from '../models/LiveClass.js';
import Course from '../models/Course.js';
import Settings from '../models/Settings.js';
import {
  fetchCompletedLiveStreams,
  fetchUpcomingLiveStreams,
  fetchCurrentLiveStreams,
  parseDuration
} from '../utils/youtubeApi.js';

/**
 * Create live class manually
 * @route POST /api/live
 * @access Admin only
 */
export const createLiveClass = async (req, res) => {
  try {
    const {
      title,
      description,
      courseId,
      youtubeUrl,
      scheduledStartTime,
      scheduledAt,
      duration,
      instructor
    } = req.body;

    // Debug logging
    console.log('Create Live Class - Received data:', {
      title,
      youtubeUrl,
      scheduledStartTime,
      scheduledAt,
      courseId,
      duration
    });

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    if (!youtubeUrl || !youtubeUrl.trim()) {
      return res.status(400).json({
        success: false,
        message: 'YouTube URL is required'
      });
    }

    // Use scheduledAt if scheduledStartTime not provided (for backward compatibility)
    const scheduleTime = scheduledStartTime || scheduledAt;
    
    if (!scheduleTime) {
      return res.status(400).json({
        success: false,
        message: 'Scheduled time is required'
      });
    }

    // Validate course if provided
    if (courseId) {
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }
    }

    // Extract YouTube video ID from URL
    const youtubeId = extractYouTubeId(youtubeUrl);
    if (!youtubeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid YouTube URL'
      });
    }

    const liveClass = new LiveClass({
      title,
      description,
      course: courseId || null,
      youtubeVideoId: youtubeId,
      youtubeUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      thumbnail: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
      scheduledStartTime: scheduleTime,
      duration: duration || 60,
      instructor: instructor || 'EduSphere Team',
      status: 'scheduled'
    });

    await liveClass.save();

    res.status(201).json({
      success: true,
      message: 'Live class created successfully',
      data: liveClass
    });
  } catch (error) {
    console.error('Create live class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create live class',
      error: error.message
    });
  }
};

/**
 * Get all live classes (admin only)
 * @route GET /api/live
 * @access Admin
 */
export const getAllLiveClasses = async (req, res) => {
  try {
    const { status } = req.query;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    let filter = {};
    if (status) {
      filter.status = status;
    }

    // For students, only show live classes from enrolled courses
    if (userRole === 'student' && userId) {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(userId).select('enrolledCourses');
      
      if (!user || !user.enrolledCourses || user.enrolledCourses.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: []
        });
      }
      
      // Filter to only include classes from enrolled courses (or general classes without a course)
      filter.$or = [
        { course: { $in: user.enrolledCourses } },
        { course: null },
        { course: { $exists: false } }
      ];
    }

    const liveClasses = await LiveClass.find(filter)
      .populate('course', 'title instructor')
      .sort({ scheduledStartTime: -1 })
      .select('-__v');

    // Update status dynamically based on current time
    const now = new Date();
    const updatedClasses = [];

    for (const liveClass of liveClasses) {
      const scheduledTime = new Date(liveClass.scheduledStartTime);
      const endTime = liveClass.endTime ? new Date(liveClass.endTime) : new Date(scheduledTime.getTime() + liveClass.duration * 60000);
      
      let newStatus = liveClass.status;

      // Skip if already completed or cancelled
      if (liveClass.status === 'completed' || liveClass.status === 'cancelled') {
        updatedClasses.push(liveClass);
        continue;
      }

      // Determine status based on time
      if (now >= scheduledTime && now <= endTime) {
        newStatus = 'live';
      } else if (now > endTime) {
        newStatus = 'completed';
        if (!liveClass.endTime) {
          liveClass.endTime = endTime;
        }
        if (!liveClass.recordingAvailable) {
          liveClass.recordingAvailable = true;
          liveClass.recordingUrl = liveClass.youtubeUrl;
        }
      } else {
        newStatus = 'scheduled';
      }

      // Update if status changed
      if (newStatus !== liveClass.status) {
        liveClass.status = newStatus;
        if (newStatus === 'live' && !liveClass.actualStartTime) {
          liveClass.actualStartTime = now;
        }
        await liveClass.save();
      }

      updatedClasses.push(liveClass);
    }

    res.status(200).json({
      success: true,
      count: updatedClasses.length,
      data: updatedClasses
    });
  } catch (error) {
    console.error('Get all live classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live classes',
      error: error.message
    });
  }
};

/**
 * Get all live classes for a course
 * @route GET /api/live/course/:courseId
 * @access Public
 */
export const getCourseLiveClasses = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { status } = req.query;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // For students, check if they are enrolled in the course (or if course is free)
    if (userRole === 'student' && userId) {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(userId).select('enrolledCourses');
      const isEnrolled = user && user.enrolledCourses && user.enrolledCourses.some(cId => cId.toString() === courseId.toString());
      
      // Allow access if enrolled OR if course is free
      if (!isEnrolled && !course.isFree) {
        return res.status(403).json({
          success: false,
          message: 'You must be enrolled in this course to access live classes'
        });
      }
    }

    let filter = { course: courseId };
    if (status) {
      filter.status = status;
    }

    const liveClasses = await LiveClass.find(filter)
      .sort({ scheduledStartTime: -1 })
      .select('-__v');

    // Update status dynamically based on current time
    const now = new Date();
    const updatedClasses = [];

    for (const liveClass of liveClasses) {
      const scheduledTime = new Date(liveClass.scheduledStartTime);
      const endTime = liveClass.endTime ? new Date(liveClass.endTime) : new Date(scheduledTime.getTime() + liveClass.duration * 60000);
      
      let newStatus = liveClass.status;

      // Skip if already completed or cancelled
      if (liveClass.status === 'completed' || liveClass.status === 'cancelled') {
        updatedClasses.push(liveClass);
        continue;
      }

      // Determine status based on time
      if (now >= scheduledTime && now <= endTime) {
        newStatus = 'live';
      } else if (now > endTime) {
        newStatus = 'completed';
        if (!liveClass.endTime) {
          liveClass.endTime = endTime;
        }
        if (!liveClass.recordingAvailable) {
          liveClass.recordingAvailable = true;
          liveClass.recordingUrl = liveClass.youtubeUrl;
        }
      } else {
        newStatus = 'scheduled';
      }

      // Update if status changed
      if (newStatus !== liveClass.status) {
        liveClass.status = newStatus;
        if (newStatus === 'live' && !liveClass.actualStartTime) {
          liveClass.actualStartTime = now;
        }
        await liveClass.save();
      }

      updatedClasses.push(liveClass);
    }

    res.status(200).json({
      success: true,
      count: updatedClasses.length,
      data: updatedClasses
    });
  } catch (error) {
    console.error('Get live classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live classes',
      error: error.message
    });
  }
};

/**
 * Get single live class
 * @route GET /api/live/:id
 * @access Public
 */
export const getLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id)
      .populate('course', 'title category instructor');

    if (!liveClass) {
      return res.status(404).json({
        success: false,
        message: 'Live class not found'
      });
    }

    // Increment view count
    liveClass.views += 1;
    await liveClass.save();

    res.status(200).json({
      success: true,
      data: liveClass
    });
  } catch (error) {
    console.error('Get live class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live class',
      error: error.message
    });
  }
};

/**
 * Update live class
 * @route PUT /api/live/:id
 * @access Admin only
 */
export const updateLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);

    if (!liveClass) {
      return res.status(404).json({
        success: false,
        message: 'Live class not found'
      });
    }

    const allowedUpdates = [
      'title',
      'description',
      'scheduledStartTime',
      'status',
      'duration',
      'instructor',
      'recordingAvailable',
      'recordingUrl'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        liveClass[field] = req.body[field];
      }
    });

    await liveClass.save();

    res.status(200).json({
      success: true,
      message: 'Live class updated successfully',
      data: liveClass
    });
  } catch (error) {
    console.error('Update live class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update live class',
      error: error.message
    });
  }
};

/**
 * Delete live class
 * @route DELETE /api/live/:id
 * @access Admin only
 */
export const deleteLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);

    if (!liveClass) {
      return res.status(404).json({
        success: false,
        message: 'Live class not found'
      });
    }

    await liveClass.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Live class deleted successfully'
    });
  } catch (error) {
    console.error('Delete live class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete live class',
      error: error.message
    });
  }
};

/**
 * Auto-sync completed live streams from YouTube and add to courses
 * @route POST /api/live/sync
 * @access Admin only
 */
export const syncYouTubeLiveStreams = async (req, res) => {
  try {
    const { courseId } = req.body;

    // Get settings
    const settings = await Settings.findById('app_settings');
    const channelId = settings?.youtubeChannelId || process.env.YOUTUBE_CHANNEL_ID;

    if (!channelId) {
      return res.status(400).json({
        success: false,
        message: 'YouTube channel ID not configured'
      });
    }

    // Validate course if provided
    if (courseId) {
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }
    }

    // Fetch completed live streams
    const completedStreams = await fetchCompletedLiveStreams(channelId, 20);

    let addedCount = 0;
    let skippedCount = 0;

    for (const stream of completedStreams) {
      const videoId = stream.id;
      
      // Check if already exists
      const existing = await LiveClass.findOne({ youtubeVideoId: videoId });
      if (existing) {
        skippedCount++;
        continue;
      }

      // Get duration
      const duration = parseDuration(stream.contentDetails?.duration || 'PT0M');

      // Create live class
      const liveClass = new LiveClass({
        title: stream.snippet.title,
        description: stream.snippet.description,
        course: courseId, // Will be null if not provided
        youtubeVideoId: videoId,
        youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnail: stream.snippet.thumbnails?.maxres?.url || 
                   stream.snippet.thumbnails?.high?.url ||
                   `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        scheduledStartTime: new Date(stream.liveStreamingDetails?.scheduledStartTime || stream.snippet.publishedAt),
        actualStartTime: new Date(stream.liveStreamingDetails?.actualStartTime || stream.snippet.publishedAt),
        endTime: new Date(stream.liveStreamingDetails?.actualEndTime || Date.now()),
        duration,
        status: 'completed',
        recordingAvailable: true,
        recordingUrl: `https://www.youtube.com/watch?v=${videoId}`,
        views: parseInt(stream.statistics?.viewCount || 0)
      });

      await liveClass.save();
      addedCount++;
    }

    // Update last sync time
    if (settings) {
      settings.lastYoutubeSync = new Date();
      await settings.save();
    }

    res.status(200).json({
      success: true,
      message: 'YouTube live streams synced successfully',
      data: {
        addedCount,
        skippedCount,
        totalFound: completedStreams.length
      }
    });
  } catch (error) {
    console.error('Sync YouTube live streams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync live streams',
      error: error.message
    });
  }
};

/**
 * Helper function to extract YouTube video ID
 */
function extractYouTubeId(url) {
  if (!url) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}
