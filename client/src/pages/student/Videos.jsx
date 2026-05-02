import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Search,
  Filter,
  Clock,
  CheckCircle,
  BookOpen,
  X,
  Grid3x3,
  List,
  Download,
  ExternalLink,
  Calendar,
  Eye,
  Folder,
  FolderOpen,
  Home,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

// Helper functions
const getYouTubeId = (url) => {
  if (!url) return null;
  
  let videoId = null;
  
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0];
  }
  else if (url.includes('watch?v=')) {
    videoId = url.split('watch?v=')[1]?.split(/[?&]/)[0];
  }
  else if (url.includes('embed/')) {
    videoId = url.split('embed/')[1]?.split(/[?&]/)[0];
  }
  else if (url.includes('/v/')) {
    videoId = url.split('/v/')[1]?.split(/[?&]/)[0];
  }
  
  return (videoId && videoId.length === 11) ? videoId : null;
};

const getVideoThumbnail = (video) => {
  if (video.thumbnail && !video.thumbnail.includes('?si=')) return video.thumbnail;
  const isYoutube = video.source === 'youtube' || video.videoSource === 'youtube';
  const videoUrl = video.url || video.videoUrl || video.thumbnail;
  if (isYoutube && videoUrl) {
    const videoId = getYouTubeId(videoUrl);
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
  }
  return video.thumbnail;
};

const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedFolder, setSelectedFolder] = useState(null); // null = all, 'root' = root only
  const [folderTree, setFolderTree] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch folders when course changes
  useEffect(() => {
    if (selectedCourse && selectedCourse !== 'all') {
      fetchFolders(selectedCourse);
    } else {
      setFolderTree([]);
      setSelectedFolder(null);
    }
  }, [selectedCourse]);

  useEffect(() => {
    filterVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videos, searchQuery, selectedCourse, selectedFolder]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch videos
      const videosRes = await axios.get(`${API_URL}/api/videos`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Fetch user's enrolled courses
      const coursesRes = await axios.get(`${API_URL}/api/courses/enrolled`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const videosData = videosRes.data.data || videosRes.data || [];
      const coursesData = coursesRes.data.data || coursesRes.data || [];

      console.log('Videos fetched:', videosData.length, videosData);
      console.log('Courses fetched:', coursesData.length, coursesData);

      setVideos(videosData);
      setFilteredVideos(videosData);
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        window.location.href = '/login';
      }
      setVideos([]);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFolders = async (courseId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/api/folders/course/${courseId}/tree`,
        {
          params: { contentType: 'videos' },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setFolderTree(response.data.data || []);
      setSelectedFolder(null); // Reset to show all
    } catch (error) {
      console.error('Error fetching folders:', error);
      setFolderTree([]);
    }
  };

  const toggleFolderExpand = (folderId) => {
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

  // Get all folder IDs recursively (for filtering videos in subfolder)
  const getFolderAndChildIds = useCallback((folders, targetId) => {
    const ids = [];
    const findAndCollect = (folderList) => {
      for (const folder of folderList) {
        if (folder._id === targetId) {
          ids.push(folder._id);
          collectAllChildIds(folder.children || []);
          return true;
        }
        if (folder.children && findAndCollect(folder.children)) {
          return true;
        }
      }
      return false;
    };
    const collectAllChildIds = (children) => {
      for (const child of children) {
        ids.push(child._id);
        if (child.children) {
          collectAllChildIds(child.children);
        }
      }
    };
    findAndCollect(folders);
    return ids;
  }, []);

  const filterVideos = () => {
    if (!videos || videos.length === 0) {
      setFilteredVideos([]);
      return;
    }

    let filtered = [...videos];

    // Course filter
    if (selectedCourse !== 'all') {
      filtered = filtered.filter((v) => v.course?._id === selectedCourse || v.courseId === selectedCourse);
    }

    // Folder filter (only when course is selected)
    if (selectedCourse !== 'all' && selectedFolder !== null) {
      if (selectedFolder === 'root') {
        // Root-only: videos without folder
        filtered = filtered.filter((v) => !v.folder);
      } else {
        // Specific folder: include folder and all its children
        const folderIds = getFolderAndChildIds(folderTree, selectedFolder);
        filtered = filtered.filter((v) => {
          const videoFolderId = v.folder?._id || v.folder;
          return folderIds.includes(videoFolderId);
        });
      }
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.title?.toLowerCase().includes(q) ||
          v.description?.toLowerCase().includes(q) ||
          v.course?.title?.toLowerCase().includes(q)
      );
    }

    setFilteredVideos(filtered);
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
  };

  const closeVideoModal = () => {
    setSelectedVideo(null);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Video Library 🎬
        </h1>
        <p className="text-gray-400 text-sm md:text-base">
          Access your course video lectures anytime
        </p>
      </motion.div>

      {/* Search and Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 md:mb-8 space-y-4"
      >
        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="hidden md:flex items-center gap-2 bg-gray-800/50 border border-gray-700 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Course Filter */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center gap-2 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-xl text-white hover:bg-gray-800 transition-colors shrink-0"
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>

          <div className={`flex items-center gap-3 ${showFilters ? 'flex' : 'hidden md:flex'}`}>
            <button
              onClick={() => setSelectedCourse('all')}
              className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap shrink-0 ${
                selectedCourse === 'all'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
              }`}
            >
              All Courses
            </button>
            {courses.map((course) => (
              <button
                key={course._id}
                onClick={() => setSelectedCourse(course._id)}
                className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap shrink-0 ${
                  selectedCourse === course._id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
                }`}
              >
                {course.title}
              </button>
            ))}
          </div>
        </div>

        {/* Folder Filter (only when course is selected and has folders) */}
        {selectedCourse !== 'all' && folderTree.length > 0 && (
          <div className="border-t border-gray-700/50 pt-3">
            <div className="flex items-center gap-2 mb-3">
              <Folder className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium text-gray-400">Filter by Folder:</span>
            </div>
            
            {/* Horizontal quick filter buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin mb-2">
              <button
                onClick={() => setSelectedFolder(null)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                  selectedFolder === null
                    ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/30'
                    : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
                }`}
              >
                All Folders
              </button>
              <button
                onClick={() => setSelectedFolder('root')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  selectedFolder === 'root'
                    ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/30'
                    : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
                }`}
              >
                <Home className="w-3 h-3" />
                Root
              </button>
            </div>
            
            {/* Nested folder tree */}
            <div className="bg-gray-800/30 rounded-xl p-3 max-h-64 overflow-y-auto scrollbar-thin">
              <FolderTreeItem
                folders={folderTree}
                selectedFolder={selectedFolder}
                expandedFolders={expandedFolders}
                onSelect={setSelectedFolder}
                onToggle={toggleFolderExpand}
                depth={0}
              />
            </div>
          </div>
        )}

        {/* Results Info */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Showing {filteredVideos.length} of {videos.length} videos
            {selectedFolder && selectedFolder !== null && (
              <span className="ml-1 text-yellow-400">
                (in {selectedFolder === 'root' ? 'Root' : folderTree.find(f => f._id === selectedFolder)?.name || 'folder'})
              </span>
            )}
          </span>
          {(selectedCourse !== 'all' || searchQuery || selectedFolder) && (
            <button
              onClick={() => {
                setSelectedCourse('all');
                setSearchQuery('');
                setSelectedFolder(null);
              }}
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredVideos.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20"
        >
          <Play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No videos found</h3>
          <p className="text-gray-500">
            {searchQuery || selectedCourse !== 'all'
              ? 'Try adjusting your filters or search query'
              : 'Videos will appear here once you enroll in courses'}
          </p>
        </motion.div>
      )}

      {/* Video Grid/List */}
      {!loading && filteredVideos.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6'
              : 'space-y-4'
          }
        >
          {filteredVideos.map((video, index) => (
            <VideoCard
              key={video._id}
              video={video}
              index={index}
              viewMode={viewMode}
              onClick={() => handleVideoClick(video)}
              formatDuration={formatDuration}
            />
          ))}
        </motion.div>
      )}

      {/* Video Player Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <VideoModal video={selectedVideo} onClose={closeVideoModal} />
        )}
      </AnimatePresence>
    </div>
  );
};

// Video Card Component
const VideoCard = ({ video, index, viewMode, onClick, formatDuration }) => {
  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        onClick={onClick}
        className="group bg-gray-900/80 border border-gray-700/50 rounded-xl p-4 hover:border-blue-500/50 transition-all cursor-pointer"
      >
        <div className="flex gap-4">
          {/* Thumbnail */}
          <div className="relative w-32 md:w-48 shrink-0 aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-blue-600/20 to-purple-600/20">
            {video.thumbnail ? (
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center w-full h-full">
                <Play className="w-8 h-8 text-gray-600" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Play className="w-10 h-10 text-white" fill="white" />
            </div>
            {video.duration && (
              <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-xs rounded">
                {formatDuration(video.duration)}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-white mb-1 line-clamp-1 group-hover:text-blue-400 transition-colors">
              {video.title}
            </h3>
            <p className="text-sm text-gray-400 mb-2 line-clamp-2">{video.description}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
              {video.course?.title && (
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {video.course.title}
                </span>
              )}
              {video.views && (
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {video.views} views
                </span>
              )}
              {video.uploadDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(video.uploadDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="group bg-gray-900/80 border border-gray-700/50 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all cursor-pointer"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-gradient-to-br from-blue-600/20 to-purple-600/20">
        {getVideoThumbnail(video) ? (
          <img
            src={getVideoThumbnail(video)}
            alt={video.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = '<div class="flex items-center justify-center w-full h-full"><svg class="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div>';
            }}
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full">
            <Play className="w-12 h-12 text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Play className="w-12 h-12 text-white" fill="white" />
        </div>
        {video.duration && (
          <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-xs rounded">
            {formatDuration(video.duration)}
          </div>
        )}
        {video.watched && (
          <div className="absolute top-2 right-2">
            <CheckCircle className="w-5 h-5 text-green-500" fill="currentColor" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-base font-semibold text-white mb-1 line-clamp-2 group-hover:text-blue-400 transition-colors">
          {video.title}
        </h3>
        <p className="text-sm text-gray-400 mb-3 line-clamp-2">{video.description}</p>
        
        <div className="flex items-center justify-between text-xs text-gray-500">
          {video.course?.title && (
            <span className="flex items-center gap-1 truncate">
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="truncate">{video.course.title}</span>
            </span>
          )}
          {video.views && (
            <span className="flex items-center gap-1 shrink-0">
              <Eye className="w-3 h-3" />
              {video.views}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Video Player Modal
const VideoModal = ({ video, onClose }) => {
  const getYouTubeId = (url) => {
    if (!url) return null;
    let videoId = null;
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0];
    } else if (url.includes('watch?v=')) {
      videoId = url.split('watch?v=')[1]?.split(/[?&]/)[0];
    } else if (url.includes('embed/')) {
      videoId = url.split('embed/')[1]?.split(/[?&]/)[0];
    } else if (url.includes('/v/')) {
      videoId = url.split('/v/')[1]?.split(/[?&]/)[0];
    }
    return (videoId && videoId.length === 11) ? videoId : null;
  };

  const isYoutube = video.source === 'youtube' || video.videoSource === 'youtube';
  const videoUrl = video.url || video.videoUrl;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 20 }}
        className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{video.title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Video Player */}
        <div className="aspect-video bg-black">
          {isYoutube && videoUrl ? (
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${getYouTubeId(videoUrl)}`}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              className="w-full h-full"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <Play className="w-16 h-16 mx-auto mb-4" />
                <p>Video not available</p>
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Description</h3>
            <p className="text-white">{video.description || 'No description available'}</p>
          </div>

          {video.course && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Course</h3>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span className="text-white">{video.course.title}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {video.downloadUrl && (
              <a
                href={video.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            )}
            {video.externalUrl && (
              <a
                href={video.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Open External
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Recursive Folder Tree Component for nested folder display
const FolderTreeItem = ({ folders, selectedFolder, expandedFolders, onSelect, onToggle, depth = 0 }) => {
  return (
    <div className="space-y-1">
      {folders.map((folder) => {
        const hasChildren = folder.children && folder.children.length > 0;
        const isExpanded = expandedFolders.has(folder._id);
        const isSelected = selectedFolder === folder._id;
        
        return (
          <div key={folder._id}>
            <div
              className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? 'bg-yellow-600/20 text-yellow-400'
                  : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
              }`}
              style={{ paddingLeft: `${depth * 12 + 8}px` }}
            >
              {/* Expand/Collapse button */}
              {hasChildren ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle(folder._id);
                  }}
                  className="p-0.5 hover:bg-gray-600/50 rounded transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  )}
                </button>
              ) : (
                <span className="w-4" /> // Placeholder for alignment
              )}
              
              {/* Folder icon and name */}
              <button
                onClick={() => onSelect(folder._id)}
                className="flex items-center gap-2 flex-1 text-left"
              >
                {isExpanded ? (
                  <FolderOpen className="w-4 h-4 text-yellow-400" />
                ) : (
                  <Folder className="w-4 h-4 text-yellow-400" />
                )}
                <span className="text-sm font-medium truncate">{folder.name}</span>
              </button>
            </div>
            
            {/* Children - recursive */}
            {hasChildren && isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
              >
                <FolderTreeItem
                  folders={folder.children}
                  selectedFolder={selectedFolder}
                  expandedFolders={expandedFolders}
                  onSelect={onSelect}
                  onToggle={onToggle}
                  depth={depth + 1}
                />
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Videos;
