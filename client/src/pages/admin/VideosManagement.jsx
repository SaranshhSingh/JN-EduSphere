import { useState, useEffect } from 'react';
import { 
  Video, Search, Plus, Filter, Edit, Trash2, Eye, 
  Play, Clock, BookOpen, Upload
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const VideosManagement = () => {
  const [videos, setVideos] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    courseId: '',
    subcategory: '',
    videoType: 'youtube',
    youtubeUrl: '',
    videoFile: null
  });
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchVideos();
    fetchCourses();
  }, []);

  // Refetch courses when modal opens
  useEffect(() => {
    if (showUploadForm && courses.length === 0) {
      fetchCourses();
    }
  }, [showUploadForm, courses.length]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses`);
      console.log('Courses response:', response.data);
      console.log('Courses length:', response.data?.length);
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      alert('Failed to load courses: ' + error.message);
    }
  };

  const handleUploadVideo = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      
      if (uploadData.videoType === 'youtube') {
        // Extract YouTube video ID from URL - strip all query params
        let youtubeId = uploadData.youtubeUrl;
        
        // Handle youtu.be/VIDEO_ID format
        if (uploadData.youtubeUrl.includes('youtu.be/')) {
          youtubeId = uploadData.youtubeUrl.split('youtu.be/')[1]?.split(/[?&]/)[0];
        }
        // Handle youtube.com/watch?v=VIDEO_ID format
        else if (uploadData.youtubeUrl.includes('watch?v=')) {
          youtubeId = uploadData.youtubeUrl.split('watch?v=')[1]?.split(/[?&]/)[0];
        }
        // Handle youtube.com/embed/VIDEO_ID format
        else if (uploadData.youtubeUrl.includes('embed/')) {
          youtubeId = uploadData.youtubeUrl.split('embed/')[1]?.split(/[?&]/)[0];
        }
        // Handle youtube.com/v/VIDEO_ID format
        else if (uploadData.youtubeUrl.includes('/v/')) {
          youtubeId = uploadData.youtubeUrl.split('/v/')[1]?.split(/[?&]/)[0];
        }
        // Plain video ID with query params
        else if (youtubeId.includes('?')) {
          youtubeId = youtubeId.split('?')[0];
        }
        
        console.log('Uploading YouTube video:', { youtubeId, title: uploadData.title });
        
        await axios.post(`${API_URL}/api/videos`, {
          title: uploadData.title,
          description: uploadData.description || '',
          courseId: uploadData.courseId,
          subcategory: uploadData.subcategory || '',
          videoSource: 'youtube',
          youtubeId: youtubeId,
          duration: 0
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        console.log('Uploading video file:', uploadData.videoFile?.name);
        
        const formData = new FormData();
        formData.append('video', uploadData.videoFile);
        formData.append('title', uploadData.title);
        formData.append('description', uploadData.description || '');
        formData.append('courseId', uploadData.courseId);
        formData.append('subcategory', uploadData.subcategory || '');
        formData.append('videoSource', 'firebase');
        formData.append('duration', '0');
        
        await axios.post(`${API_URL}/api/videos`, formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }
      
      alert('Video added successfully!');
      console.log('Video added, refreshing list...');
      setShowUploadForm(false);
      setUploadData({
        title: '',
        description: '',
        courseId: '',
        subcategory: '',
        videoType: 'youtube',
        youtubeUrl: '',
        videoFile: null
      });
      fetchVideos();
    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Failed to upload video: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/videos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Videos response:', response.data);
      setVideos(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/api/videos/${videoId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Video deleted successfully');
        fetchVideos();
      } catch (error) {
        console.error('Error deleting video:', error);
        alert('Failed to delete video');
      }
    }
  };

  const handleViewVideo = (video) => {
    setSelectedVideo(video);
    setShowPlayerModal(true);
  };

  const handleEditVideo = (video) => {
    setEditData({
      title: video.title,
      description: video.description,
      duration: video.duration
    });
    setSelectedVideo(video);
    setShowEditModal(true);
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/api/videos/${selectedVideo._id}`,
        editData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Video updated successfully');
      setShowEditModal(false);
      fetchVideos();
    } catch (error) {
      console.error('Error updating video:', error);
      alert('Failed to update video');
    } finally {
      setUpdating(false);
    }
  };

  const getYouTubeId = (url) => {
    if (!url) return null;
    
    // Handle different YouTube URL formats
    let videoId = null;
    
    // youtu.be/VIDEO_ID or youtu.be/VIDEO_ID?si=...
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0];
    }
    // youtube.com/watch?v=VIDEO_ID
    else if (url.includes('watch?v=')) {
      videoId = url.split('watch?v=')[1]?.split(/[?&]/)[0];
    }
    // youtube.com/embed/VIDEO_ID
    else if (url.includes('embed/')) {
      videoId = url.split('embed/')[1]?.split(/[?&]/)[0];
    }
    // youtube.com/v/VIDEO_ID
    else if (url.includes('/v/')) {
      videoId = url.split('/v/')[1]?.split(/[?&]/)[0];
    }
    
    // Return only if it's a valid 11-character YouTube ID
    return (videoId && videoId.length === 11) ? videoId : null;
  };

  const getVideoThumbnail = (video) => {
    const isYoutube = video.source === 'youtube' || video.videoSource === 'youtube';
    const videoUrl = video.url || video.videoUrl;
    
    if (isYoutube && videoUrl) {
      // Always regenerate thumbnail URL with clean video ID
      const videoId = getYouTubeId(videoUrl);
      return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
    }
    
    // For non-YouTube videos, use stored thumbnail
    return video.thumbnail || null;
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = filterCourse === 'all' || video.courseId === filterCourse;
    return matchesSearch && matchesCourse;
  });

  const stats = {
    total: videos.length,
    youtube: videos.filter(v => v.source === 'youtube').length,
    uploaded: videos.filter(v => v.source === 'upload').length,
    totalDuration: videos.reduce((sum, v) => sum + (parseInt(v.duration) || 0), 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Video Management</h1>
          <p className="text-gray-400">Manage all course videos and lectures</p>
        </div>
        <button 
          onClick={async () => {
            setShowUploadForm(true);
            // Always fetch latest courses when opening modal
            await fetchCourses();
            console.log('Opening modal, courses:', courses);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Video
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Videos</p>
              <h3 className="text-3xl font-bold text-white">{stats.total}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10">
              <Video className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">YouTube Videos</p>
              <h3 className="text-3xl font-bold text-white">{stats.youtube}</h3>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10">
              <Play className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Uploaded</p>
              <h3 className="text-3xl font-bold text-white">{stats.uploaded}</h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10">
              <Upload className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Duration</p>
              <h3 className="text-3xl font-bold text-white">{Math.floor(stats.totalDuration / 60)}h</h3>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10">
              <Clock className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#0F62FE]/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
              style={{colorScheme: 'dark'}}
            >
              <option value="all" className="bg-gray-800 text-white">All Courses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="text-center py-20">
          <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No videos found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div
              key={video._id}
              className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-[#0F62FE]/50 transition-all"
            >
              {/* Video Thumbnail */}
              <div className="relative h-48 bg-[#1F2937] overflow-hidden">
                {getVideoThumbnail(video) ? (
                  <img 
                    src={getVideoThumbnail(video)} 
                    alt={video.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-16 h-16 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg></div>';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="w-16 h-16 text-gray-600" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <div className="w-16 h-16 rounded-full bg-[#0F62FE]/90 flex items-center justify-center">
                    <Play className="w-8 h-8 text-white ml-1" />
                  </div>
                </div>
                {video.duration && (
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-xs rounded">
                    {video.duration}
                  </div>
                )}
              </div>

              {/* Video Details */}
              <div className="p-4">
                <h3 className="text-white font-bold mb-2 line-clamp-2">
                  {video.title}
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  {video.description || 'No description'}
                </p>

                <div className="flex items-center gap-2 text-gray-300 text-sm mb-4 pb-4 border-b border-white/10">
                  <BookOpen className="w-4 h-4" />
                  <span>{video.courseName || 'Unknown Course'}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleViewVideo(video)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                  <button 
                    onClick={() => handleEditVideo(video)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteVideo(video._id)}
                    className="px-3 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Video Modal */}
      {showUploadForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Add Video</h2>
            </div>
            <form onSubmit={handleUploadVideo} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Video Title *</label>
                <input type="text" required value={uploadData.title || ''} onChange={(e) => setUploadData({...uploadData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Description</label>
                <textarea value={uploadData.description || ''} onChange={(e) => setUploadData({...uploadData, description: e.target.value})} rows="3" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Course * ({courses.length} available)</label>
                <select required value={uploadData.courseId || ''} onChange={(e) => setUploadData({...uploadData, courseId: e.target.value, subcategory: ''})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                  <option value="" className="bg-gray-800 text-white">Select Course</option>
                  {courses.length === 0 && <option disabled className="bg-gray-800 text-white">No courses available - Create a course first</option>}
                  {courses.map(c => (
                    <option key={c._id} value={c._id} className="bg-gray-800 text-white">{c.title}</option>
                  ))}
                </select>
              </div>
              {uploadData.courseId && courses.find(c => c._id === uploadData.courseId)?.subcategories?.length > 0 && (
                <div>
                  <label className="block text-gray-300 mb-2">Subcategory</label>
                  <select value={uploadData.subcategory || ''} onChange={(e) => setUploadData({...uploadData, subcategory: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                    <option value="" className="bg-gray-800 text-white">No Subcategory</option>
                    {courses.find(c => c._id === uploadData.courseId)?.subcategories?.map((sub, idx) => (
                      <option key={idx} value={sub.name} className="bg-gray-800 text-white">{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-gray-300 mb-2">Video Type *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-gray-300">
                    <input type="radio" checked={uploadData.videoType === 'youtube'} onChange={() => setUploadData({...uploadData, videoType: 'youtube'})} className="w-4 h-4" />
                    YouTube
                  </label>
                  <label className="flex items-center gap-2 text-gray-300">
                    <input type="radio" checked={uploadData.videoType === 'upload'} onChange={() => setUploadData({...uploadData, videoType: 'upload'})} className="w-4 h-4" />
                    Upload File
                  </label>
                </div>
              </div>
              {uploadData.videoType === 'youtube' ? (
                <div>
                  <label className="block text-gray-300 mb-2">YouTube URL *</label>
                  <input type="url" required placeholder="https://youtube.com/watch?v=..." value={uploadData.youtubeUrl || ''} onChange={(e) => setUploadData({...uploadData, youtubeUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              ) : (
                <div>
                  <label className="block text-gray-300 mb-2">Video File *</label>
                  <input type="file" required accept="video/*" onChange={(e) => setUploadData({...uploadData, videoFile: e.target.files[0]})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium disabled:opacity-50">
                  {uploading ? 'Uploading...' : 'Add Video'}
                </button>
                <button type="button" onClick={() => setShowUploadForm(false)} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {showPlayerModal && selectedVideo && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={() => setShowPlayerModal(false)}>
          <div className="bg-[#1a1f2e] border border-gray-700 rounded-lg w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-xl font-semibold text-white">{selectedVideo.title}</h3>
              <button
                onClick={() => setShowPlayerModal(false)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {((selectedVideo.source === 'youtube' || selectedVideo.videoSource === 'youtube') && (selectedVideo.url || selectedVideo.videoUrl)) ? (
                <div className="aspect-video">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${getYouTubeId(selectedVideo.url || selectedVideo.videoUrl)}`}
                    title={selectedVideo.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="rounded-lg"
                  />
                </div>
              ) : (selectedVideo.url || selectedVideo.videoUrl) ? (
                <video
                  controls
                  className="w-full rounded-lg"
                  src={selectedVideo.url || selectedVideo.videoUrl}
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="aspect-video flex items-center justify-center bg-gray-800 rounded-lg">
                  <p className="text-gray-400">Video source not available</p>
                </div>
              )}
              {selectedVideo.description && (
                <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-gray-300">{selectedVideo.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Video Modal */}
      {showEditModal && selectedVideo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1a1f2e] border border-gray-700 rounded-lg p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Edit Video</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleUpdateVideo} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  value={editData.title || ''}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  value={editData.description || ''}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Duration (e.g., 10:30)</label>
                <input
                  type="text"
                  value={editData.duration || ''}
                  onChange={(e) => setEditData({ ...editData, duration: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
                  placeholder="MM:SS"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Update Video'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideosManagement;
