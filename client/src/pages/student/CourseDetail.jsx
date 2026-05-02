import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Play,
  Lock,
  CheckCircle,
  Clock,
  BookOpen,
  Video,
  FileText,
  Download,
  Star,
  Users,
  IndianRupee,
  ChevronDown,
  ChevronRight,
  PlayCircle,
  Award,
  Target,
  Sparkles,
  Share2,
  Heart,
  Folder,
  FolderOpen,
  Home,
  Radio,
  Calendar,
  ExternalLink
} from 'lucide-react';
import axios from 'axios';
import VideoPlayer from '../../components/student/VideoPlayer';
import { API_URL } from '../../utils/constants';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [notes, setNotes] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [folderTree, setFolderTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollmentChecked, setEnrollmentChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set(['root']));
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedLiveClass, setSelectedLiveClass] = useState(null);
  const [showLivePlayer, setShowLivePlayer] = useState(false);
  
  // Check if we're on the enrolled course route (/course/:id vs /courses/:id)
  const isEnrolledRoute = location.pathname.startsWith('/course/') && !location.pathname.startsWith('/courses/');

  useEffect(() => {
    if (id) {
      fetchCourseData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      setEnrollmentChecked(false);
      const token = localStorage.getItem('token');
      
      // Fetch course details with enrollment status from backend
      const courseRes = await axios.get(`${API_URL}/api/courses/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      console.log('Course data:', courseRes.data);
      setCourse(courseRes.data);
      
      // Use isEnrolled from backend API response (or isFree courses are accessible)
      const userEnrolled = courseRes.data.isEnrolled || courseRes.data.isFree;
      console.log('Backend enrollment check:', { 
        isEnrolled: courseRes.data.isEnrolled, 
        isFree: courseRes.data.isFree, 
        isEnrolledRoute,
        finalEnrolled: userEnrolled 
      });
      
      // If user is accessing enrolled route but NOT enrolled, redirect to preview
      if (isEnrolledRoute && !userEnrolled) {
        console.warn('User accessing enrolled route but not enrolled, redirecting...');
        navigate(`/courses/${id}`, { replace: true });
        return;
      }
      
      setIsEnrolled(userEnrolled);
      setEnrollmentChecked(true);
      
      // If enrolled, set activeTab to content by default
      if (userEnrolled) {
        setActiveTab('content');
      }

      // Fetch folder tree for curriculum organization
      try {
        const foldersRes = await axios.get(`${API_URL}/api/folders/course/${id}/tree`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Folder tree response:', foldersRes.data);
        setFolderTree(foldersRes.data?.data || []);
        // Auto-expand first folder if exists
        if (foldersRes.data?.data?.length > 0) {
          setExpandedFolders(new Set(['root', foldersRes.data.data[0]._id]));
        }
      } catch (err) {
        console.log('No folders found for this course', err);
        setFolderTree([]);
      }

      // Fetch ALL videos (with includeAll=true to get nested folder videos too)
      try {
        const videosRes = await axios.get(`${API_URL}/api/videos/course/${id}`, {
          params: { includeAll: 'true' },
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Videos response:', videosRes.data);
        const videoData = videosRes.data?.data || videosRes.data || [];
        setVideos(Array.isArray(videoData) ? videoData : []);
        
        // Set first video as selected if available
        if (Array.isArray(videoData) && videoData.length > 0) {
          setSelectedVideo(videoData[0]);
        }
      } catch (err) {
        console.log('No videos found for this course', err);
        setVideos([]);
      }

      // Fetch ALL notes (with includeAll=true to get nested folder notes too)
      try {
        const notesRes = await axios.get(`${API_URL}/api/notes/course/${id}`, {
          params: { includeAll: 'true' },
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Notes response:', notesRes.data);
        const noteData = notesRes.data?.data || notesRes.data || [];
        setNotes(Array.isArray(noteData) ? noteData : []);
      } catch (err) {
        console.log('No notes found for this course', err);
        setNotes([]);
      }

      // Fetch Live Classes for this course
      try {
        const liveRes = await axios.get(`${API_URL}/api/live/course/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Live classes response:', liveRes.data);
        const liveData = liveRes.data?.data || liveRes.data || [];
        setLiveClasses(Array.isArray(liveData) ? liveData : []);
      } catch (err) {
        console.log('No live classes found for this course', err);
        setLiveClasses([]);
      }

    } catch (error) {
      console.error('Error fetching course data:', error);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  // Toggle folder expansion
  const toggleFolder = (folderId) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const handleEnroll = async () => {
    if (course.isFree) {
      // Handle free enrollment
      try {
        const token = localStorage.getItem('token');
        await axios.post(
          `${API_URL}/api/courses/${id}/enroll`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsEnrolled(true);
        alert('Successfully enrolled in the course!');
        fetchCourseData(); // Refresh data
      } catch (error) {
        console.error('Enrollment error:', error);
        alert('Failed to enroll: ' + (error.response?.data?.message || error.message));
      }
    } else {
      // Redirect to payment
      navigate(`/payments?courseId=${id}`);
    }
  };

  const handleVideoSelect = (video) => {
    if (isEnrolled || video.isFree) {
      setSelectedVideo(video);
      setShowVideoPlayer(true);
      setActiveTab('content');
    }
  };

  // Mark video as completed in user progress
  const markVideoCompleted = async (videoId) => {
    if (!isEnrolled || !videoId) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/api/courses/${id}/progress/video/${videoId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Failed to mark video as completed:', error);
      // Don't show error to user, progress tracking is non-critical
    }
  };

  // Mark note as viewed/completed in user progress
  const markNoteCompleted = async (noteId) => {
    if (!isEnrolled || !noteId) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/api/courses/${id}/progress/note/${noteId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Failed to mark note as completed:', error);
      // Don't show error to user, progress tracking is non-critical
    }
  };

  // Handle video player close - marks video as completed
  const handleVideoPlayerClose = () => {
    if (selectedVideo?._id) {
      markVideoCompleted(selectedVideo._id);
    }
    setShowVideoPlayer(false);
  };

  // Handle opening live class in embedded player
  const handleOpenLiveClass = (liveClass) => {
    setSelectedLiveClass(liveClass);
    setShowLivePlayer(true);
  };

  // Format time for display
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Group videos by folder (using folder._id or 'root' for null)
  const videosByFolder = useMemo(() => {
    const grouped = { root: [] };
    if (!Array.isArray(videos)) return grouped;
    
    videos.forEach(video => {
      const folderId = video.folder?._id || video.folder || 'root';
      if (!grouped[folderId]) {
        grouped[folderId] = [];
      }
      grouped[folderId].push(video);
    });
    return grouped;
  }, [videos]);

  // Group notes by folder
  const notesByFolder = useMemo(() => {
    const grouped = { root: [] };
    if (!Array.isArray(notes)) return grouped;
    
    notes.forEach(note => {
      const folderId = note.folder?._id || note.folder || 'root';
      if (!grouped[folderId]) {
        grouped[folderId] = [];
      }
      grouped[folderId].push(note);
    });
    return grouped;
  }, [notes]);

  // Count total folders
  const countFolders = (folders) => {
    let count = 0;
    folders.forEach(f => {
      count += 1;
      if (f.children && f.children.length > 0) {
        count += countFolders(f.children);
      }
    });
    return count;
  };

  // Legacy support: if no folders exist, group by subcategory string
  const groupedVideos = useMemo(() => {
    if (folderTree.length > 0) return {}; // Use folder-based rendering instead
    
    return Array.isArray(videos) ? videos.reduce((acc, video) => {
      const subcategoryName = video.subcategory || 'General';
      if (!acc[subcategoryName]) {
        acc[subcategoryName] = {
          title: subcategoryName,
          videos: [],
        };
      }
      acc[subcategoryName].videos.push(video);
      return acc;
    }, {}) : {};
  }, [videos, folderTree]);

  // Recursive function to render folder-based curriculum
  const renderFolderCurriculum = (folders, depth = 0) => {
    return folders.map(folder => {
      const folderId = folder._id;
      const folderVideos = videosByFolder[folderId] || [];
      const hasChildren = folder.children && folder.children.length > 0;
      const isExpanded = expandedFolders.has(folderId);
      const totalVideos = folderVideos.length + (hasChildren ? 
        folder.children.reduce((sum, child) => sum + (videosByFolder[child._id]?.length || 0), 0) : 0);

      return (
        <div key={folderId} className="mb-2" style={{ marginLeft: `${depth * 8}px` }}>
          {/* Folder Header */}
          <button
            onClick={() => toggleFolder(folderId)}
            className="flex items-center justify-between w-full p-3 transition-colors bg-gray-800/50 hover:bg-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-2">
              {isExpanded ? (
                <FolderOpen className="w-5 h-5 text-yellow-400" />
              ) : (
                <Folder className="w-5 h-5 text-yellow-400" />
              )}
              <span className="font-semibold text-white">{folder.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {totalVideos > 0 && (
                <span className="text-xs text-gray-500">{totalVideos} videos</span>
              )}
              <ChevronDown
                className={`w-5 h-5 text-gray-400 transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          {/* Folder Contents */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-2 space-y-2 ml-2"
              >
                {/* Videos in this folder */}
                {folderVideos.map((video, index) => {
                  const isLocked = !isEnrolled && !video.isFree;
                  const isActive = selectedVideo?._id === video._id;

                  return (
                    <button
                      key={video._id}
                      onClick={() => handleVideoSelect(video)}
                      disabled={isLocked}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                        isActive
                          ? 'bg-blue-600/20 border border-blue-500/30'
                          : 'bg-gray-800/30 hover:bg-gray-800/50'
                      } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="shrink-0">
                        {isLocked ? (
                          <Lock className="w-4 h-4 text-gray-500" />
                        ) : isActive ? (
                          <Play className="w-4 h-4 text-blue-400" />
                        ) : (
                          <Video className="w-4 h-4 text-gray-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            isActive ? 'text-blue-400' : 'text-white'
                          }`}
                        >
                          {index + 1}. {video.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {video.duration || 'Video'}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {/* Nested subfolders */}
                {hasChildren && renderFolderCurriculum(folder.children, depth + 1)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  };

  if (loading || !enrollmentChecked) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-[#0F62FE] border-t-transparent rounded-full"
        />
        <p className="text-gray-400 text-sm">
          {!enrollmentChecked ? 'Verifying enrollment...' : 'Loading course...'}
        </p>
      </div>
    );
  }

  if (!course) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-screen p-6"
      >
        <div className="p-6 rounded-full bg-gray-800/50 mb-6">
          <BookOpen className="w-16 h-16 text-gray-600" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-white">Course not found</h2>
        <p className="text-gray-400 mb-6">The course you're looking for doesn't exist</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(isEnrolledRoute ? '/my-learning' : '/courses')}
          className="px-6 py-3 text-white bg-[#0F62FE] rounded-xl hover:bg-[#0F62FE]/90 transition-colors font-medium"
        >
          {isEnrolledRoute ? 'Back to My Learning' : 'Back to Courses'}
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Back Button with Breadcrumb */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 mb-6"
      >
        <motion.button
          whileHover={{ x: -4 }}
          onClick={() => navigate(isEnrolledRoute ? '/my-learning' : '/courses')}
          className="flex items-center gap-2 text-gray-400 transition-colors hover:text-white group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:text-[#0F62FE] transition-colors" />
          <span>{isEnrolledRoute ? 'Back to My Learning' : 'Back to Courses'}</span>
        </motion.button>
        <ChevronRight className="w-4 h-4 text-gray-600" />
        <span className="text-sm text-gray-500">{isEnrolledRoute ? 'Learning Content' : 'Course Details'}</span>
      </motion.div>

      {/* Enhanced Course Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative p-8 mb-8 border overflow-hidden bg-linear-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-3xl"
      >
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0F62FE] opacity-5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-500 opacity-5 rounded-full blur-3xl" />
        
        <div className="relative flex flex-col gap-8 lg:flex-row">
          {/* Course Info */}
          <div className="flex-1">
            {/* Tags & Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-4 py-1.5 text-sm font-semibold text-[#0F62FE] border rounded-full bg-[#0F62FE]/10 border-[#0F62FE]/30 backdrop-blur-sm"
              >
                {course.category}
              </motion.span>
              {course.isFree && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="px-4 py-1.5 text-sm font-bold text-green-400 border rounded-full bg-green-500/10 border-green-500/30 flex items-center gap-1"
                >
                  <Sparkles size={14} />
                  FREE
                </motion.span>
              )}
              {isEnrolled && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="px-4 py-1.5 text-sm font-semibold text-green-400 border rounded-full bg-green-500/10 border-green-500/30 flex items-center gap-1"
                >
                  <CheckCircle size={14} />
                  Enrolled
                </motion.span>
              )}
            </div>

            {/* Title */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-4 text-4xl font-bold text-white md:text-5xl leading-tight"
            >
              {course.title}
            </motion.h1>

            {/* Description */}
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6 text-lg text-gray-300 leading-relaxed"
            >
              {course.description}
            </motion.p>

            {/* Course Stats Row */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-6 mb-8"
            >
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-xl">
                <div className="p-1.5 bg-yellow-500/20 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">4.8</p>
                  <p className="text-xs text-gray-500">Rating</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-xl">
                <div className="p-1.5 bg-[#0F62FE]/20 rounded-lg">
                  <Users className="w-4 h-4 text-[#0F62FE]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">2.4k</p>
                  <p className="text-xs text-gray-500">Students</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-xl">
                <div className="p-1.5 bg-purple-500/20 rounded-lg">
                  <Video className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{videos.length}</p>
                  <p className="text-xs text-gray-500">Videos</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-xl">
                <div className="p-1.5 bg-green-500/20 rounded-lg">
                  <Clock className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{course.duration}</p>
                  <p className="text-xs text-gray-500">Duration</p>
                </div>
              </div>
            </motion.div>

            {/* Instructor */}
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-4 mb-8 p-4 bg-gray-800/30 rounded-xl border border-gray-700/30"
            >
              <div className="flex items-center justify-center w-14 h-14 text-xl font-bold text-white rounded-full bg-linear-to-br from-[#0F62FE] to-purple-600 ring-4 ring-[#0F62FE]/10">
                {course.instructor.charAt(0)}
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Instructor</p>
                <p className="font-bold text-white text-lg">{course.instructor}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Award className="w-3.5 h-3.5 text-[#FFB020]" />
                  <span className="text-xs text-gray-400">Expert Teacher</span>
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-4"
            >
              {!isEnrolled && (
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(15, 98, 254, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEnroll}
                  className="flex items-center gap-2 px-8 py-4 text-lg font-bold text-white transition-all bg-linear-to-r from-[#0F62FE] to-[#0F62FE]/80 rounded-xl shadow-lg shadow-[#0F62FE]/20"
                >
                  {course.isFree ? (
                    <>
                      <PlayCircle className="w-6 h-6" />
                      Enroll for Free
                    </>
                  ) : (
                    <>
                      <IndianRupee className="w-5 h-5" />
                      Enroll Now - ₹{course.price.toLocaleString()}
                    </>
                  )}
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-6 py-4 font-medium text-white bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors border border-gray-700/50"
              >
                <Share2 className="w-5 h-5" />
                Share
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-6 py-4 font-medium text-white bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors border border-gray-700/50"
              >
                <Heart className="w-5 h-5" />
                Save
              </motion.button>
            </motion.div>
          </div>

          {/* Course Thumbnail / Preview */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:w-1/3"
          >
            <div className="relative overflow-hidden aspect-video bg-linear-to-br from-[#0F62FE]/20 to-purple-600/20 rounded-2xl border border-gray-700/50 shadow-2xl group">
              {course.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="object-cover w-full h-full transition-transform group-hover:scale-105 duration-500"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <BookOpen className="w-24 h-24 text-[#0F62FE]/50" />
                </div>
              )}
              {selectedVideo && isEnrolled && (
                <motion.div 
                  whileHover={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm cursor-pointer transition-colors"
                  onClick={() => setActiveTab('content')}
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="p-6 rounded-full bg-[#0F62FE]/90"
                  >
                    <Play className="w-12 h-12 text-white" />
                  </motion.div>
                </motion.div>
              )}
              
              {/* Preview badge */}
              {!isEnrolled && (
                <div className="absolute top-4 right-4 px-3 py-1.5 bg-black/70 backdrop-blur-md rounded-lg text-xs font-semibold text-white flex items-center gap-1">
                  <Target size={12} />
                  Preview Available
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Enhanced Tabs */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex gap-2 pb-2 mb-8 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-700"
      >
        {[
          { id: 'overview', label: 'Overview', icon: Target },
          { id: 'content', label: 'Content', icon: PlayCircle },
          { id: 'live', label: 'Live Classes', icon: Radio, badge: liveClasses.filter(l => l.status === 'live' || l.status === 'scheduled').length || null },
          { id: 'notes', label: 'Resources', icon: FileText }
        ].map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#0F62FE] text-white shadow-lg shadow-[#0F62FE]/30'
                : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700/50'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
            {tab.badge && (
              <span className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                activeTab === tab.id 
                  ? 'bg-white/20 text-white' 
                  : 'bg-red-500/20 text-red-400'
              }`}>
                {tab.badge}
              </span>
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="p-6 border bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl md:p-8">
              <h2 className="mb-4 text-2xl font-bold text-white">What you'll learn</h2>
              <div className="grid gap-4 mb-8 md:grid-cols-2">
                {[
                  'Complete understanding of exam pattern',
                  'Comprehensive study materials',
                  'Practice tests and mock exams',
                  'Expert tips and strategies',
                  'Previous year questions analysis',
                  'Time management techniques',
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle className="flex-shrink-0 w-5 h-5 mt-1 text-green-400" />
                    <span className="text-gray-300">{item}</span>
                  </div>
                ))}
              </div>

              <h2 className="mb-4 text-2xl font-bold text-white">Course Content</h2>
              <div className="mb-4 text-gray-300">
                {folderTree.length > 0 
                  ? `${countFolders(folderTree)} folders • ${videos.length} videos • ${notes.length} notes`
                  : `${Object.keys(groupedVideos).length || 1} modules • ${videos.length} videos • ${notes.length} notes`
                }
              </div>
            </div>
          )}

          {/* Content Tab - Videos */}
          {activeTab === 'content' && (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Video Player */}
              <div className="lg:col-span-2">
                {selectedVideo ? (
                  <div className="overflow-hidden border bg-linear-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl">
                    {/* Video Preview/Thumbnail */}
                    <div className="relative bg-black aspect-video group cursor-pointer" onClick={() => setShowVideoPlayer(true)}>
                      {selectedVideo.videoSource === 'youtube' ? (
                        <img
                          src={`https://img.youtube.com/vi/${selectedVideo.videoUrl}/maxresdefault.jpg`}
                          alt={selectedVideo.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                          <Video className="w-24 h-24 text-gray-700" />
                        </div>
                      )}
                      
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                        {isEnrolled || selectedVideo.isFree ? (
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center shadow-2xl"
                          >
                            <Play className="w-10 h-10 text-white ml-1" />
                          </motion.div>
                        ) : (
                          <div className="text-center">
                            <Lock className="w-16 h-16 mb-4 text-gray-300 mx-auto" />
                            <p className="text-white font-semibold">Enroll to watch</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Video Info */}
                    <div className="p-6">
                      <h2 className="mb-2 text-2xl font-bold text-white">
                        {selectedVideo.title}
                      </h2>
                      <p className="mb-4 text-gray-400">{selectedVideo.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {selectedVideo.duration || '45 min'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          1,234 views
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center border bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl">
                    <Video className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                    <h3 className="mb-2 text-xl font-bold text-white">
                      No video selected
                    </h3>
                    <p className="text-gray-400">
                      Select a video from the curriculum to start learning
                    </p>
                  </div>
                )}
              </div>

              {/* Curriculum Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4 max-h-[600px] overflow-y-auto scrollbar-thin">
                  <h3 className="mb-4 text-lg font-bold text-white">Curriculum</h3>

                  {/* Folder-based curriculum (if folders exist) */}
                  {folderTree.length > 0 ? (
                    <>
                      {/* Root Videos (not in any folder) */}
                      {videosByFolder.root && videosByFolder.root.length > 0 && (
                        <div className="mb-4">
                          <button
                            onClick={() => toggleFolder('root')}
                            className="flex items-center justify-between w-full p-3 transition-colors bg-gray-800/50 hover:bg-gray-800 rounded-xl"
                          >
                            <div className="flex items-center gap-2">
                              <Home className="w-5 h-5 text-gray-400" />
                              <span className="font-semibold text-white">General Videos</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">{videosByFolder.root.length} videos</span>
                              <ChevronDown
                                className={`w-5 h-5 text-gray-400 transition-transform ${
                                  expandedFolders.has('root') ? 'rotate-180' : ''
                                }`}
                              />
                            </div>
                          </button>

                          <AnimatePresence>
                            {expandedFolders.has('root') && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="mt-2 space-y-2"
                              >
                                {videosByFolder.root.map((video, index) => {
                                  const isLocked = !isEnrolled && !video.isFree;
                                  const isActive = selectedVideo?._id === video._id;

                                  return (
                                    <button
                                      key={video._id}
                                      onClick={() => handleVideoSelect(video)}
                                      disabled={isLocked}
                                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                                        isActive
                                          ? 'bg-blue-600/20 border border-blue-500/30'
                                          : 'bg-gray-800/30 hover:bg-gray-800/50'
                                      } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                      <div className="shrink-0">
                                        {isLocked ? (
                                          <Lock className="w-4 h-4 text-gray-500" />
                                        ) : isActive ? (
                                          <Play className="w-4 h-4 text-blue-400" />
                                        ) : (
                                          <Video className="w-4 h-4 text-gray-500" />
                                        )}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p
                                          className={`text-sm font-medium truncate ${
                                            isActive ? 'text-blue-400' : 'text-white'
                                          }`}
                                        >
                                          {index + 1}. {video.title}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {video.duration || 'Video'}
                                        </p>
                                      </div>
                                    </button>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}

                      {/* Render folder tree recursively */}
                      {renderFolderCurriculum(folderTree, 0)}
                    </>
                  ) : (
                    /* Legacy: Group by subcategory if no folders */
                    Object.entries(groupedVideos).map(([subcategoryName, module]) => (
                      <div key={subcategoryName} className="mb-4">
                        <button
                          onClick={() => toggleFolder(subcategoryName)}
                          className="flex items-center justify-between w-full p-3 transition-colors bg-gray-800/50 hover:bg-gray-800 rounded-xl"
                        >
                          <span className="font-semibold text-white">{module.title}</span>
                          <ChevronDown
                            className={`w-5 h-5 text-gray-400 transition-transform ${
                              expandedFolders.has(subcategoryName) ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {expandedFolders.has(subcategoryName) && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="mt-2 space-y-2"
                            >
                              {module.videos.map((video, index) => {
                                const isLocked = !isEnrolled && !video.isFree;
                                const isActive = selectedVideo?._id === video._id;

                                return (
                                  <button
                                    key={video._id}
                                    onClick={() => handleVideoSelect(video)}
                                    disabled={isLocked}
                                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                                      isActive
                                        ? 'bg-blue-600/20 border border-blue-500/30'
                                        : 'bg-gray-800/30 hover:bg-gray-800/50'
                                    } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                  >
                                    <div className="shrink-0">
                                      {isLocked ? (
                                        <Lock className="w-4 h-4 text-gray-500" />
                                      ) : isActive ? (
                                        <Play className="w-4 h-4 text-blue-400" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-gray-500" />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p
                                        className={`text-sm font-medium truncate ${
                                          isActive ? 'text-blue-400' : 'text-white'
                                        }`}
                                      >
                                        {index + 1}. {video.title}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {video.duration || '45 min'}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))
                  )}

                  {/* Empty state */}
                  {videos.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No videos available yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {notes.length > 0 ? (
                notes.map((note) => (
                  <motion.div
                    key={note._id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 transition-all border bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl hover:border-blue-500/50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <FileText className="w-10 h-10 text-blue-400" />
                      {isEnrolled || note.isFree ? (
                        <a
                          href={note.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => markNoteCompleted(note._id)}
                          className="p-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : (
                        <Lock className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-white">
                      {note.title}
                    </h3>
                    <p className="mb-4 text-sm text-gray-400 line-clamp-2">
                      {note.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>PDF Document</span>
                      {note.isFree && (
                        <span className="px-2 py-1 text-green-400 rounded bg-green-500/20">
                          Free
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 col-span-full">
                  <FileText className="w-16 h-16 mb-4 text-gray-600" />
                  <h3 className="mb-2 text-xl font-bold text-white">
                    No notes available yet
                  </h3>
                  <p className="text-gray-400">
                    Notes will be added by the instructor soon
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Live Classes Tab */}
          {activeTab === 'live' && (
            <div className="space-y-6">
              {/* Live Now Section */}
              {liveClasses.filter(lc => lc.status === 'live').length > 0 && (
                <div className="p-6 border bg-gradient-to-br from-red-900/30 to-gray-900/80 backdrop-blur-xl border-red-500/30 rounded-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="relative">
                      <Radio className="w-6 h-6 text-red-500" />
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Live Now</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {liveClasses.filter(lc => lc.status === 'live').map((liveClass) => (
                      <motion.div
                        key={liveClass._id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative overflow-hidden border bg-gray-800/50 border-red-500/50 rounded-xl group"
                      >
                        {/* Thumbnail */}
                        <div className="relative aspect-video">
                          <img
                            src={liveClass.thumbnail || `https://img.youtube.com/vi/${liveClass.youtubeVideoId}/maxresdefault.jpg`}
                            alt={liveClass.title}
                            className="object-cover w-full h-full"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                          <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-red-600 rounded-lg text-white text-sm font-bold">
                            <Radio className="w-4 h-4 animate-pulse" />
                            LIVE
                          </div>
                        </div>
                        {/* Content */}
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{liveClass.title}</h3>
                          <p className="text-sm text-gray-400 mb-3 line-clamp-2">{liveClass.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">{liveClass.instructor}</span>
                            <motion.button
                              onClick={() => handleOpenLiveClass(liveClass)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors"
                            >
                              <Play className="w-4 h-4" />
                              Join Now
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming Classes Section */}
              {liveClasses.filter(lc => lc.status === 'scheduled').length > 0 && (
                <div className="p-6 border bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-6 h-6 text-blue-400" />
                    <h2 className="text-xl font-bold text-white">Upcoming Classes</h2>
                  </div>
                  <div className="space-y-4">
                    {liveClasses.filter(lc => lc.status === 'scheduled').sort((a, b) => new Date(a.scheduledStartTime) - new Date(b.scheduledStartTime)).map((liveClass) => {
                      const scheduledDate = new Date(liveClass.scheduledStartTime);
                      const now = new Date();
                      const diffMs = scheduledDate - now;
                      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                      
                      let timeLabel = '';
                      if (diffMs < 0) {
                        timeLabel = 'Starting soon...';
                      } else if (diffHours < 1) {
                        timeLabel = 'Starting in less than an hour';
                      } else if (diffHours < 24) {
                        timeLabel = `Starts in ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
                      } else {
                        timeLabel = `Starts in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
                      }

                      return (
                        <motion.div
                          key={liveClass._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-4 p-4 border bg-gray-800/30 border-gray-700/30 rounded-xl hover:border-blue-500/30 transition-colors"
                        >
                          {/* Thumbnail */}
                          <div className="relative w-32 h-20 flex-shrink-0 rounded-lg overflow-hidden">
                            <img
                              src={liveClass.thumbnail || `https://img.youtube.com/vi/${liveClass.youtubeVideoId}/maxresdefault.jpg`}
                              alt={liveClass.title}
                              className="object-cover w-full h-full"
                            />
                            <div className="absolute inset-0 bg-black/30" />
                          </div>
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <h3 className="text-white font-semibold mb-1 truncate">{liveClass.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {scheduledDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {scheduledDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-blue-400 mt-1">{timeLabel}</p>
                          </div>
                          {/* Action */}
                          <motion.button
                            onClick={() => handleOpenLiveClass(liveClass)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-blue-600 text-white rounded-lg font-medium text-sm transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            Preview
                          </motion.button>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Completed/Recorded Classes Section */}
              {liveClasses.filter(lc => lc.status === 'completed').length > 0 && (
                <div className="p-6 border bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border-gray-700/50 rounded-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <PlayCircle className="w-6 h-6 text-green-400" />
                    <h2 className="text-xl font-bold text-white">Recorded Sessions</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {liveClasses.filter(lc => lc.status === 'completed').map((liveClass) => (
                      <motion.div
                        key={liveClass._id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="overflow-hidden border bg-gray-800/30 border-gray-700/30 rounded-xl hover:border-green-500/30 transition-colors group"
                      >
                        {/* Thumbnail */}
                        <div className="relative aspect-video">
                          <img
                            src={liveClass.thumbnail || `https://img.youtube.com/vi/${liveClass.youtubeVideoId}/maxresdefault.jpg`}
                            alt={liveClass.title}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              className="w-14 h-14 bg-green-500/90 rounded-full flex items-center justify-center"
                            >
                              <Play className="w-7 h-7 text-white ml-1" />
                            </motion.div>
                          </div>
                          <div className="absolute top-3 left-3 px-2 py-1 bg-green-600/80 rounded text-white text-xs font-medium">
                            Recorded
                          </div>
                          <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/70 rounded text-white text-xs">
                            {liveClass.duration} min
                          </div>
                        </div>
                        {/* Content */}
                        <div className="p-4">
                          <h3 className="text-white font-semibold mb-1 line-clamp-1">{liveClass.title}</h3>
                          <p className="text-xs text-gray-500 mb-3">
                            {new Date(liveClass.scheduledStartTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                          <button
                            onClick={() => handleOpenLiveClass(liveClass)}
                            className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-gray-700 hover:bg-green-600 text-white rounded-lg font-medium text-sm transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            Watch Recording
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {liveClasses.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="p-6 mb-6 rounded-full bg-gray-800/50">
                    <Radio className="w-16 h-16 text-gray-600" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-white">No Live Classes Yet</h3>
                  <p className="text-gray-400 max-w-md">
                    Live classes for this course will appear here. Check back soon or visit the Live Classes section for all available sessions.
                  </p>
                  <motion.button
                    onClick={() => navigate('/live')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 px-6 py-3 bg-[#0F62FE] hover:bg-[#0F62FE]/90 text-white rounded-xl font-semibold transition-colors"
                  >
                    Browse All Live Classes
                  </motion.button>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Video Player Modal */}
      <AnimatePresence>
        {showVideoPlayer && selectedVideo && (
          <VideoPlayer
            video={selectedVideo}
            onClose={handleVideoPlayerClose}
          />
        )}
      </AnimatePresence>

      {/* Live Class Player Modal */}
      <AnimatePresence>
        {showLivePlayer && selectedLiveClass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
            onClick={() => setShowLivePlayer(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl bg-[#1a1f2e] rounded-xl overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-800">
                <button
                  onClick={() => setShowLivePlayer(false)}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <ArrowLeft size={18} />
                  <span>Back to Course</span>
                </button>
                <div className="flex-1 mx-4 text-center">
                  <h3 className="text-lg font-bold text-white">{selectedLiveClass.title}</h3>
                  <p className="text-sm text-gray-400">{selectedLiveClass.instructor}</p>
                </div>
                <div className="flex items-center gap-3">
                  {selectedLiveClass.status === 'live' && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-red-600 rounded-lg text-white text-sm font-bold animate-pulse">
                      <Radio className="w-4 h-4" />
                      LIVE
                    </span>
                  )}
                  <button
                    onClick={() => setShowLivePlayer(false)}
                    className="text-gray-400 hover:text-white transition-colors p-2"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* YouTube Embedded Player */}
              <div className="aspect-video bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedLiveClass.youtubeVideoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={selectedLiveClass.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>

              {/* Info Section */}
              <div className="p-6 border-t border-gray-800">
                <p className="text-gray-300 mb-4">{selectedLiveClass.description}</p>
                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span>{formatDate(selectedLiveClass.scheduledStartTime)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-400" />
                    <span>{formatTime(selectedLiveClass.scheduledStartTime)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-purple-400" />
                    <span>{selectedLiveClass.duration} min</span>
                  </div>
                  {course && (
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-yellow-400" />
                      <span>{course.title}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CourseDetail;
