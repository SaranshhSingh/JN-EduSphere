import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Video, FileText, Plus, Edit, Trash2, 
  Upload, Eye, Play, Download, Save, X
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const CourseContent = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  
  // Video Upload State
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoFormData, setVideoFormData] = useState({
    title: '',
    description: '',
    videoType: 'youtube',
    youtubeUrl: '',
    videoFile: null,
    subcategory: '',
    order: 0,
    duration: ''
  });
  
  // Note Upload State
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [uploadingNote, setUploadingNote] = useState(false);
  const [noteFormData, setNoteFormData] = useState({
    title: '',
    description: '',
    pdfFile: null,
    subcategory: '',
    category: 'Study Material'
  });
  
  // Course Details Edit State
  const [editingCourse, setEditingCourse] = useState(false);
  const [courseEditData, setCourseEditData] = useState({
    syllabus: '',
    requirements: [],
    whatYouWillLearn: []
  });
  const [newRequirement, setNewRequirement] = useState('');
  const [newLearningPoint, setNewLearningPoint] = useState('');

  useEffect(() => {
    fetchCourseDetails();
    fetchCourseVideos();
    fetchCourseNotes();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/${courseId}`);
      setCourse(response.data);
      setCourseEditData({
        syllabus: response.data.syllabus || '',
        requirements: response.data.requirements || [],
        whatYouWillLearn: response.data.whatYouWillLearn || []
      });
    } catch (error) {
      console.error('Error fetching course:', error);
      alert('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseVideos = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching videos for course:', courseId);
      const response = await axios.get(`${API_URL}/api/videos?courseId=${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Videos response:', response.data);
      setVideos(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const fetchCourseNotes = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching notes for course:', courseId);
      const response = await axios.get(`${API_URL}/api/notes/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Notes response:', response.data);
      setNotes(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    setUploadingVideo(true);
    
    try {
      const token = localStorage.getItem('token');
      
      if (videoFormData.videoType === 'youtube') {
        const youtubeId = videoFormData.youtubeUrl.includes('youtube.com') || videoFormData.youtubeUrl.includes('youtu.be')
          ? videoFormData.youtubeUrl.split('v=')[1]?.split('&')[0] || videoFormData.youtubeUrl.split('/').pop()
          : videoFormData.youtubeUrl;
        
        console.log('Adding YouTube video to course:', courseId);
        const response = await axios.post(`${API_URL}/api/videos`, {
          title: videoFormData.title,
          description: videoFormData.description,
          courseId: courseId,
          subcategory: videoFormData.subcategory || '',
          videoSource: 'youtube',
          youtubeId: youtubeId,
          duration: parseInt(videoFormData.duration) || 0,
          order: videoFormData.order
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Video added:', response.data);
      } else {
        const formData = new FormData();
        formData.append('video', videoFormData.videoFile);
        formData.append('title', videoFormData.title);
        formData.append('description', videoFormData.description);
        formData.append('courseId', courseId);
        formData.append('subcategory', videoFormData.subcategory || '');
        formData.append('videoSource', 'firebase');
        formData.append('duration', parseInt(videoFormData.duration) || 0);
        formData.append('order', videoFormData.order);
        
        console.log('Uploading video file to course:', courseId);
        const response = await axios.post(`${API_URL}/api/videos`, formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        console.log('Video uploaded:', response.data);
      }
      
      alert('Video added successfully!');
      setShowVideoModal(false);
      setVideoFormData({
        title: '',
        description: '',
        videoType: 'youtube',
        youtubeUrl: '',
        videoFile: null,
        subcategory: '',
        order: 0,
        duration: ''
      });
      fetchCourseVideos();
    } catch (error) {
      console.error('Error adding video:', error);
      alert('Failed to add video: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    setUploadingNote(true);
    
    try {
      const token = localStorage.getItem('token');
      
      // First, upload the PDF file if provided
      let pdfUrl = '';
      if (noteFormData.pdfFile) {
        const uploadFormData = new FormData();
        uploadFormData.append('pdf', noteFormData.pdfFile);
        
        const uploadResponse = await axios.post(
          `${API_URL}/api/upload/pdf`,
          uploadFormData,
          {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );
        
        pdfUrl = uploadResponse.data.data?.fileUrl || uploadResponse.data.fileUrl;
      }
      
      // Then create the note with the uploaded PDF URL
      await axios.post(`${API_URL}/api/notes`, {
        title: noteFormData.title,
        description: noteFormData.description,
        courseId: courseId,
        subcategory: noteFormData.subcategory || '',
        category: noteFormData.category || 'General',
        pdfUrl: pdfUrl,
        topic: noteFormData.title,
        order: 0
      }, {
        headers: { 
          Authorization: `Bearer ${token}`
        }
      });
      
      alert('Note added successfully!');
      setShowNoteModal(false);
      setNoteFormData({
        title: '',
        description: '',
        pdfFile: null,
        subcategory: '',
        category: 'Study Material'
      });
      fetchCourseNotes();
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploadingNote(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/videos/${videoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Video deleted successfully');
      fetchCourseVideos();
    } catch (error) {
      console.error('Error deleting video:', error);
      alert('Failed to delete video');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/notes/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Note deleted successfully');
      fetchCourseNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note');
    }
  };

  const handleUpdateCourseDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/api/courses/${courseId}`,
        courseEditData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Course details updated successfully');
      setEditingCourse(false);
      fetchCourseDetails();
    } catch (error) {
      console.error('Error updating course:', error);
      alert('Failed to update course details');
    }
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setCourseEditData({
        ...courseEditData,
        requirements: [...courseEditData.requirements, newRequirement.trim()]
      });
      setNewRequirement('');
    }
  };

  const removeRequirement = (index) => {
    setCourseEditData({
      ...courseEditData,
      requirements: courseEditData.requirements.filter((_, i) => i !== index)
    });
  };

  const addLearningPoint = () => {
    if (newLearningPoint.trim()) {
      setCourseEditData({
        ...courseEditData,
        whatYouWillLearn: [...courseEditData.whatYouWillLearn, newLearningPoint.trim()]
      });
      setNewLearningPoint('');
    }
  };

  const removeLearningPoint = (index) => {
    setCourseEditData({
      ...courseEditData,
      whatYouWillLearn: courseEditData.whatYouWillLearn.filter((_, i) => i !== index)
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <button
          onClick={() => navigate('/admin/courses')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Courses
        </button>
        
        <div className="bg-linear-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-white/20 rounded-xl p-6 backdrop-blur-sm">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold text-white">{course?.title}</h1>
                </div>
                <p className="text-gray-300 text-lg">{course?.description}</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <span className="px-4 py-2 bg-blue-500/30 text-blue-300 rounded-lg font-medium border border-blue-400/30">
                  {course?.category}
                </span>
                <span className="px-4 py-2 bg-white/10 text-gray-300 rounded-lg flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  {videos.length} Videos
                </span>
                <span className="px-4 py-2 bg-white/10 text-gray-300 rounded-lg flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {notes.length} Notes
                </span>
                <span className="px-4 py-2 bg-green-500/20 text-green-300 rounded-lg font-semibold border border-green-400/30">₹{course?.price}</span>
              </div>

              {/* Subcategories Section */}
              {course?.subcategories && course.subcategories.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Subcategories ({course.subcategories.length})</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSelectedSubcategory('all');
                        setActiveTab('videos');
                      }}
                      className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                        selectedSubcategory === 'all'
                          ? 'bg-blue-500 text-white border-blue-400'
                          : 'bg-purple-500/20 text-purple-300 border-purple-400/30 hover:bg-purple-500/30'
                      }`}
                    >
                      All Content
                    </button>
                    {course.subcategories.map((sub, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedSubcategory(sub.name);
                          setActiveTab('videos');
                        }}
                        className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                          selectedSubcategory === sub.name
                            ? 'bg-blue-500 text-white border-blue-400'
                            : 'bg-purple-500/20 text-purple-300 border-purple-400/30 hover:bg-purple-500/30'
                        }`}
                      >
                        {sub.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <img 
              src={course?.thumbnail || 'https://via.placeholder.com/200x120'} 
              alt={course?.title}
              className="w-40 h-28 object-cover rounded-xl shadow-lg border border-white/20"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex gap-2 border-b border-white/10">
          {['overview', 'videos', 'notes'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Course Details</h2>
                {!editingCourse ? (
                  <button
                    onClick={() => setEditingCourse(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Details
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateCourseDetails}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingCourse(false);
                        setCourseEditData({
                          syllabus: course.syllabus || '',
                          requirements: course.requirements || [],
                          whatYouWillLearn: course.whatYouWillLearn || []
                        });
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Syllabus */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-2">Syllabus</h3>
                {editingCourse ? (
                  <textarea
                    value={courseEditData.syllabus}
                    onChange={(e) => setCourseEditData({ ...courseEditData, syllabus: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    rows="5"
                    placeholder="Enter course syllabus..."
                  />
                ) : (
                  <p className="text-gray-400 whitespace-pre-wrap">
                    {course?.syllabus || 'No syllabus added yet'}
                  </p>
                )}
              </div>

              {/* Requirements */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-2">Requirements</h3>
                {editingCourse && (
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={newRequirement}
                      onChange={(e) => setNewRequirement(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addRequirement()}
                      className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                      placeholder="Add a requirement..."
                    />
                    <button
                      onClick={addRequirement}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                )}
                <ul className="space-y-2">
                  {courseEditData.requirements.length > 0 ? (
                    courseEditData.requirements.map((req, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-400">
                        <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                        <span className="flex-1">{req}</span>
                        {editingCourse && (
                          <button
                            onClick={() => removeRequirement(index)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500">No requirements added yet</li>
                  )}
                </ul>
              </div>

              {/* What You'll Learn */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">What You'll Learn</h3>
                {editingCourse && (
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={newLearningPoint}
                      onChange={(e) => setNewLearningPoint(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addLearningPoint()}
                      className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                      placeholder="Add a learning point..."
                    />
                    <button
                      onClick={addLearningPoint}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                )}
                <ul className="space-y-2">
                  {courseEditData.whatYouWillLearn.length > 0 ? (
                    courseEditData.whatYouWillLearn.map((point, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-400">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        <span className="flex-1">{point}</span>
                        {editingCourse && (
                          <button
                            onClick={() => removeLearningPoint(index)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500">No learning points added yet</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Videos Tab */}
        {activeTab === 'videos' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                Course Videos ({selectedSubcategory === 'all' ? videos.length : videos.filter(v => v.subcategory === selectedSubcategory).length})
                {selectedSubcategory !== 'all' && (
                  <span className="ml-2 text-sm text-purple-400">- {selectedSubcategory}</span>
                )}
              </h2>
              <button
                onClick={() => setShowVideoModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Video
              </button>
            </div>

            {videos.length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
                <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No videos added yet</p>
                <button
                  onClick={() => setShowVideoModal(true)}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add First Video
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos
                  .filter(video => selectedSubcategory === 'all' || video.subcategory === selectedSubcategory)
                  .map((video) => (
                  <div
                    key={video._id}
                    className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all"
                  >
                    <div className="aspect-video bg-gray-800 relative">
                      {video.videoSource === 'youtube' ? (
                        <img
                          src={`https://img.youtube.com/vi/${video.videoUrl}/mqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-16 h-16 text-gray-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          onClick={() => window.open(
                            video.videoSource === 'youtube' 
                              ? `https://www.youtube.com/watch?v=${video.videoUrl}`
                              : video.videoUrl,
                            '_blank'
                          )}
                          className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          <Play className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteVideo(video._id)}
                          className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-white font-semibold mb-1">{video.title}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2 mb-2">{video.description}</p>
                      {video.subcategory && (
                        <span className="inline-block px-2 py-0.5 bg-purple-500/20 text-purple-300 text-xs rounded mb-2 border border-purple-400/30">
                          {video.subcategory}
                        </span>
                      )}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="px-2 py-1 bg-white/5 rounded">
                          {video.videoSource === 'youtube' ? 'YouTube' : 'Uploaded'}
                        </span>
                        {video.duration > 0 && (
                          <span>{video.duration} min</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                Course Notes ({selectedSubcategory === 'all' ? notes.length : notes.filter(n => n.subcategory === selectedSubcategory).length})
                {selectedSubcategory !== 'all' && (
                  <span className="ml-2 text-sm text-purple-400">- {selectedSubcategory}</span>
                )}
              </h2>
              <button
                onClick={() => setShowNoteModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Note
              </button>
            </div>

            {notes.length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
                <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No notes added yet</p>
                <button
                  onClick={() => setShowNoteModal(true)}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add First Note
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes
                  .filter(note => selectedSubcategory === 'all' || note.subcategory === selectedSubcategory)
                  .map((note) => (
                  <div
                    key={note._id}
                    className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-blue-500/50 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-blue-500/20 rounded-lg">
                        <FileText className="w-6 h-6 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">{note.title}</h3>
                        <p className="text-gray-400 text-sm mb-3">{note.description}</p>
                        {note.subcategory && (
                          <span className="inline-block px-2 py-0.5 bg-purple-500/20 text-purple-300 text-xs rounded mb-2 border border-purple-400/30">
                            {note.subcategory}
                          </span>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 bg-white/5 text-gray-400 text-xs rounded">
                            {note.category || 'Study Material'}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => window.open(note.fileUrl, '_blank')}
                              className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteNote(note._id)}
                              className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Video Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Add Video</h2>
            </div>
            <form onSubmit={handleAddVideo} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Video Type</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="youtube"
                      checked={videoFormData.videoType === 'youtube'}
                      onChange={(e) => setVideoFormData({ ...videoFormData, videoType: e.target.value })}
                      className="w-4 h-4"
                    />
                    <span className="text-white">YouTube</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="upload"
                      checked={videoFormData.videoType === 'upload'}
                      onChange={(e) => setVideoFormData({ ...videoFormData, videoType: e.target.value })}
                      className="w-4 h-4"
                    />
                    <span className="text-white">Upload File</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title*</label>
                <input
                  type="text"
                  required
                  value={videoFormData.title}
                  onChange={(e) => setVideoFormData({ ...videoFormData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="Enter video title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description*</label>
                <textarea
                  required
                  value={videoFormData.description}
                  onChange={(e) => setVideoFormData({ ...videoFormData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  rows="3"
                  placeholder="Enter video description"
                />
              </div>

              {course?.subcategories && course.subcategories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Subcategory</label>
                  <select
                    value={videoFormData.subcategory || ''}
                    onChange={(e) => setVideoFormData({ ...videoFormData, subcategory: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    style={{colorScheme: 'dark'}}
                  >
                    <option value="" className="bg-gray-800 text-white">No Subcategory</option>
                    {course.subcategories.map((sub, idx) => (
                      <option key={idx} value={sub.name} className="bg-gray-800 text-white">{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {videoFormData.videoType === 'youtube' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">YouTube URL*</label>
                  <input
                    type="text"
                    required
                    value={videoFormData.youtubeUrl}
                    onChange={(e) => setVideoFormData({ ...videoFormData, youtubeUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Video File*</label>
                  <input
                    type="file"
                    required
                    accept="video/*"
                    onChange={(e) => setVideoFormData({ ...videoFormData, videoFile: e.target.files[0] })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-500 file:text-white hover:file:bg-blue-600"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    value={videoFormData.duration}
                    onChange={(e) => setVideoFormData({ ...videoFormData, duration: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Order</label>
                  <input
                    type="number"
                    value={videoFormData.order}
                    onChange={(e) => setVideoFormData({ ...videoFormData, order: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={uploadingVideo}
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {uploadingVideo ? 'Uploading...' : 'Add Video'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-xl max-w-2xl w-full">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Add Note</h2>
            </div>
            <form onSubmit={handleAddNote} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title*</label>
                <input
                  type="text"
                  required
                  value={noteFormData.title}
                  onChange={(e) => setNoteFormData({ ...noteFormData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="Enter note title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description*</label>
                <textarea
                  required
                  value={noteFormData.description}
                  onChange={(e) => setNoteFormData({ ...noteFormData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  rows="3"
                  placeholder="Enter note description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                <select
                  value={noteFormData.category}
                  onChange={(e) => setNoteFormData({ ...noteFormData, category: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  style={{colorScheme: 'dark'}}
                >
                  <option value="Study Material" className="bg-gray-800 text-white">Study Material</option>
                  <option value="Previous Year Papers" className="bg-gray-800 text-white">Previous Year Papers</option>
                  <option value="Practice Questions" className="bg-gray-800 text-white">Practice Questions</option>
                  <option value="Reference" className="bg-gray-800 text-white">Reference</option>
                </select>
              </div>

              {course?.subcategories && course.subcategories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Subcategory</label>
                  <select
                    value={noteFormData.subcategory || ''}
                    onChange={(e) => setNoteFormData({ ...noteFormData, subcategory: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    style={{colorScheme: 'dark'}}
                  >
                    <option value="" className="bg-gray-800 text-white">No Subcategory</option>
                    {course.subcategories.map((sub, idx) => (
                      <option key={idx} value={sub.name} className="bg-gray-800 text-white">{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">PDF File*</label>
                <input
                  type="file"
                  required
                  accept=".pdf"
                  onChange={(e) => setNoteFormData({ ...noteFormData, pdfFile: e.target.files[0] })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-500 file:text-white hover:file:bg-blue-600"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={uploadingNote}
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {uploadingNote ? 'Uploading...' : 'Add Note'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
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

export default CourseContent;
