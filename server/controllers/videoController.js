import Video from '../models/Video.js';
import Course from '../models/Course.js';
import Folder from '../models/Folder.js';
import { uploadToFirebase, deleteFromFirebase } from '../utils/firebaseStorage.js';

/**
 * Add video to course (Firebase Upload OR YouTube Link)
 * @route POST /api/videos
 * @access Admin only
 */
export const addVideo = async (req, res) => {
  try {
    console.log('=== Add Video Request ===');
    console.log('Body:', req.body);
    console.log('File:', req.file ? 'File present' : 'No file');
    
    const { 
      title, 
      description, 
      courseId,
      folder, // Optional folder ID
      videoSource, // 'firebase' or 'youtube'
      youtubeId,    // If videoSource is 'youtube'
      duration,
      order,
      isFree 
    } = req.body;

    console.log('Parsed data:', { title, description, courseId, videoSource, youtubeId });

    // Validate required fields
    if (!title || !courseId || !videoSource) {
      console.log('Validation failed:', { title: !!title, courseId: !!courseId, videoSource: !!videoSource });
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, courseId, and videoSource are required'
      });
    }

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    let videoUrl = '';
    let videoPath = '';
    let thumbnail = '';

    // Handle Firebase video upload
    if (videoSource === 'firebase') {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No video file provided'
        });
      }

      // Upload video to Firebase
      const uploadResult = await uploadToFirebase(req.file, 'videos');
      videoUrl = uploadResult.fileUrl;
      videoPath = uploadResult.filePath;
    } 
    // Handle YouTube video
    else if (videoSource === 'youtube') {
      if (!youtubeId) {
        return res.status(400).json({
          success: false,
          message: 'YouTube video ID is required'
        });
      }

      videoUrl = youtubeId; // Store just the ID
      thumbnail = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
    } 
    else {
      return res.status(400).json({
        success: false,
        message: 'Invalid video source. Must be "firebase" or "youtube"'
      });
    }

    // Create video document
    const video = new Video({
      title,
      description: description || '',
      videoSource,
      videoUrl,
      videoPath,
      thumbnail,
      duration: duration || 0,
      course: courseId,
      folder: folder || null,
      order: order || 0,
      isFree: isFree || false
    });

    console.log('Creating video document:', video);
    await video.save();
    console.log('Video saved successfully');

    // If folder specified, add video reference to folder
    if (folder) {
      await Folder.findByIdAndUpdate(folder, {
        $push: { contents: { type: 'Video', item: video._id } }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Video added successfully',
      data: video
    });
  } catch (error) {
    console.error('Add video error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to add video',
      error: error.message
    });
  }
};

/**
 * Get all videos for a course
 * @route GET /api/videos/course/:courseId
 * @access Public
 */
export const getCourseVideos = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { folder } = req.query; // Optional folder filter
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

    // Check enrollment status
    let isEnrolled = false;
    if (userId) {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(userId).select('enrolledCourses');
      isEnrolled = user && user.enrolledCourses && user.enrolledCourses.some(cId => cId.toString() === courseId.toString());
    }

    // Build query
    const query = { course: courseId };
    
    // Handle folder filtering:
    // - folder=<id> : Get videos in specific folder
    // - folder=null or folder=root : Get only root-level videos (no folder)
    // - No folder param or folder=all : Get ALL videos in course (for general listing)
    if (folder && folder !== 'all') {
      if (folder === 'null' || folder === 'root') {
        query.folder = null;
      } else {
        query.folder = folder;
      }
    }
    // If folder not specified or folder=all, don't filter by folder (return all)

    // For non-enrolled users, only show free videos
    if (!isEnrolled && userRole !== 'admin') {
      query.isFree = true;
    }

    const videos = await Video.find(query)
      .populate('course', 'title')
      .populate('folder', 'name')
      .sort({ order: 1, createdAt: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      count: videos.length,
      isEnrolled,
      data: videos
    });
  } catch (error) {
    console.error('Get course videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos',
      error: error.message
    });
  }
};

/**
 * Get single video details
 * @route GET /api/videos/:id
 * @access Public
 */
export const getVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('course', 'title category instructor')
      .populate('subcategory', 'name color icon');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Increment view count
    video.views += 1;
    await video.save();

    res.status(200).json({
      success: true,
      data: video
    });
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video',
      error: error.message
    });
  }
};

/**
 * Update video details
 * @route PUT /api/videos/:id
 * @access Admin only
 */
export const updateVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Update fields
    const allowedUpdates = ['title', 'description', 'duration', 'order', 'isFree', 'thumbnail', 'folder'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        video[field] = req.body[field];
      }
    });

    await video.save();

    res.status(200).json({
      success: true,
      message: 'Video updated successfully',
      data: video
    });
  } catch (error) {
    console.error('Update video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update video',
      error: error.message
    });
  }
};

/**
 * Delete video
 * @route DELETE /api/videos/:id
 * @access Admin only
 */
export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // If video is on Firebase, delete from storage
    if (video.videoSource === 'firebase' && video.videoPath) {
      try {
        await deleteFromFirebase(video.videoPath);
      } catch (error) {
        console.error('Error deleting video from Firebase:', error);
        // Continue with database deletion even if Firebase delete fails
      }
    }

    await video.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete video',
      error: error.message
    });
  }
};

/**
 * Add YouTube video by URL (extracts video ID automatically)
 * @route POST /api/videos/youtube-url
 * @access Admin only
 */
export const addYouTubeVideoByUrl = async (req, res) => {
  try {
    const { title, description, courseId, youtubeUrl, duration, order, isFree } = req.body;

    // Extract YouTube video ID from URL
    const youtubeId = extractYouTubeId(youtubeUrl);
    if (!youtubeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid YouTube URL'
      });
    }

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Create video document
    const video = new Video({
      title,
      description,
      videoSource: 'youtube',
      videoUrl: youtubeId,
      thumbnail: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
      duration: duration || 0,
      course: courseId,
      order: order || 0,
      isFree: isFree || false
    });

    await video.save();

    res.status(201).json({
      success: true,
      message: 'YouTube video added successfully',
      data: video
    });
  } catch (error) {
    console.error('Add YouTube video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add YouTube video',
      error: error.message
    });
  }
};

/**
 * Get all videos for user's enrolled courses
 * For admin: returns all videos
 * For students: only enrolled course videos
 * @route GET /api/videos
 * @access Private (Student)
 */
export const getAllUserVideos = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { courseId } = req.query; // Get courseId from query params

    // If admin, return all videos (or filtered by courseId)
    if (userRole === 'admin') {
      const filter = courseId ? { course: courseId } : {};
      const videos = await Video.find(filter)
        .populate('course', 'title thumbnail')
        .populate('subcategory', 'name color icon')
        .sort({ order: 1, createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: videos.length,
        data: videos
      });
    }

    // Find user and get enrolled courses
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(userId).select('enrolledCourses');
    
    if (!user || !user.enrolledCourses || user.enrolledCourses.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: []
      });
    }

    // Get all videos from enrolled courses
    const videos = await Video.find({ course: { $in: user.enrolledCourses } })
      .populate('course', 'title thumbnail')
      .populate('subcategory', 'name color icon')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    console.error('Get user videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos',
      error: error.message
    });
  }
};

/**
 * Helper function to extract YouTube video ID from URL
 */
function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

