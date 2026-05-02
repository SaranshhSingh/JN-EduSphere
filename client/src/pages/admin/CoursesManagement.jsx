import { useState, useEffect } from 'react';
import { 
  BookOpen, Search, Plus, Filter, Edit, Trash2, 
  Eye, Users, DollarSign, Calendar, BarChart3, Video, FolderTree
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../utils/constants';

const CoursesManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'Other', 
    price: '', duration: '', instructor: '', thumbnail: '', published: false,
    subcategories: []
  });
  const [showSubcategoryForm, setShowSubcategoryForm] = useState(false);
  const [newSubcategory, setNewSubcategory] = useState({ name: '', description: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editData, setEditData] = useState({});
  const [updating, setUpdating] = useState(false);
  const [showEditSubcategoryForm, setShowEditSubcategoryForm] = useState(false);
  const [newEditSubcategory, setNewEditSubcategory] = useState({ name: '', description: '' });
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingEdit, setUploadingEdit] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/courses`);
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/api/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Course deleted successfully');
        fetchCourses();
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Failed to delete course');
      }
    }
  };

  const handleEditCourse = (course) => {
    setSelectedCourse(course);
    setEditData({
      title: course.title,
      description: course.description,
      category: course.category,
      price: course.price,
      duration: course.duration,
      instructor: course.instructor,
      thumbnail: course.thumbnail,
      published: course.published,
      subcategories: course.subcategories || []
    });
    setShowEditModal(true);
  };

  const handleViewCourse = (course) => {
    setSelectedCourse(course);
    setShowDetailsModal(true);
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/api/courses/${selectedCourse._id}`,
        editData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Course updated successfully');
      setShowEditModal(false);
      fetchCourses();
    } catch (error) {
      console.error('Error updating course:', error);
      alert('Failed to update course');
    } finally {
      setUpdating(false);
    }
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('thumbnail', file);  // Changed from 'file' to 'thumbnail'
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/api/upload/thumbnail`,
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      const thumbnailUrl = response.data.data?.fileUrl || response.data.url;
      setFormData({ ...formData, thumbnail: thumbnailUrl });
      alert('Thumbnail uploaded successfully');
    } catch (error) {
      console.error('Error uploading thumbnail:', error);
      alert('Failed to upload thumbnail');
    } finally {
      setUploading(false);
    }
  };

  const handleThumbnailUploadEdit = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingEdit(true);
    const formDataUpload = new FormData();
    formDataUpload.append('thumbnail', file);  // Changed from 'file' to 'thumbnail'
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/api/upload/thumbnail`,
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      console.log('Upload response:', response.data);
      const thumbnailUrl = response.data.data?.fileUrl || response.data.url;
      setEditData({ ...editData, thumbnail: thumbnailUrl });
      alert('Thumbnail uploaded successfully');
    } catch (error) {
      console.error('Error uploading thumbnail:', error);
      console.error('Error response:', error.response?.data);
      alert(`Failed to upload thumbnail: ${error.response?.data?.message || error.message}`);
    } finally {
      setUploadingEdit(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/courses`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowCreateModal(false);
      setFormData({ title: '', description: '', category: 'Other', price: '', duration: '', instructor: '', thumbnail: '', published: false, subcategories: [] });
      fetchCourses();
    } catch (error) {
      console.error('Error creating course:', error);
      alert('Failed to create course');
    } finally {
      setCreating(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.instructor?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterCategory === 'all' || course.category === filterCategory;
    
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: courses.length,
    published: courses.filter(c => c.published).length,
    draft: courses.filter(c => !c.published).length,
    totalStudents: courses.reduce((sum, c) => sum + (c.enrolledStudents || 0), 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Course Management</h1>
          <p className="text-gray-400">Create and manage all courses in your platform</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Course
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Courses</p>
              <h3 className="text-3xl font-bold text-white">{stats.total}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10">
              <BookOpen className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Published</p>
              <h3 className="text-3xl font-bold text-white">{stats.published}</h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10">
              <BarChart3 className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Draft</p>
              <h3 className="text-3xl font-bold text-white">{stats.draft}</h3>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500/10">
              <Edit className="w-4 h-6 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Students</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalStudents}</h3>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by course name or instructor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#0F62FE]/50 focus:ring-1 focus:ring-[#0F62FE]/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
              style={{colorScheme: 'dark'}}
            >
              <option value="all" className="bg-gray-800 text-white">All Categories</option>
              <option value="programming" className="bg-gray-800 text-white">Programming</option>
              <option value="design" className="bg-gray-800 text-white">Design</option>
              <option value="business" className="bg-gray-800 text-white">Business</option>
              <option value="marketing" className="bg-gray-800 text-white">Marketing</option>
            </select>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No courses found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course._id}
              className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-[#0F62FE]/50 transition-all"
            >
              {/* Course Thumbnail */}
              <div className="relative h-48 bg-[#0F62FE] overflow-hidden">
                {course.thumbnail ? (
                  <img 
                    src={course.thumbnail} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-white/50" />
                  </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  {course.published ? (
                    <span className="px-2 py-1 bg-green-500/90 text-white text-xs font-semibold rounded">
                      Published
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-yellow-500/90 text-white text-xs font-semibold rounded">
                      Draft
                    </span>
                  )}
                </div>
              </div>

              {/* Course Details */}
              <div className="p-5">
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                  {course.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {course.description || 'No description available'}
                </p>

                {/* Course Meta */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <Users className="w-4 h-4" />
                    <span>{course.enrolledStudents || 0} students</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <Video className="w-4 h-4" />
                    <span>{course.videoCount || 0} videos</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <DollarSign className="w-4 h-4" />
                    <span>₹{course.price || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>{course.duration || 'N/A'}</span>
                  </div>
                </div>

                {/* Instructor */}
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
                  <div className="w-8 h-8 rounded-full bg-[#FFB020] flex items-center justify-center text-white text-sm font-semibold">
                    {course.instructor?.charAt(0)?.toUpperCase() || 'I'}
                  </div>
                  <span className="text-gray-300 text-sm">{course.instructor || 'Unknown'}</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <button 
                    onClick={() => navigate(`/admin/courses/${course._id}/content`)}
                    className="flex items-center justify-center gap-1 px-2 py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors text-xs font-medium"
                  >
                    <Video className="w-3 h-3" />
                    Content
                  </button>
                  <button 
                    onClick={() => navigate(`/admin/courses/${course._id}/folders`)}
                    className="flex items-center justify-center gap-1 px-2 py-2 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 rounded-lg transition-colors text-xs font-medium"
                  >
                    <FolderTree className="w-3 h-3" />
                    Folders
                  </button>
                  <button 
                    onClick={() => handleViewCourse(course)}
                    className="flex items-center justify-center gap-1 px-2 py-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors text-xs"
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </button>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEditCourse(course)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteCourse(course._id)}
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

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Create New Course</h2>
            </div>
            <form onSubmit={handleCreateCourse} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Course Title *</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Description *</label>
                <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="4" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Category *</label>
                  <select required value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                    <option value="SSC" className="bg-gray-800 text-white">SSC</option>
                    <option value="RPSC" className="bg-gray-800 text-white">RPSC</option>
                    <option value="CTET" className="bg-gray-800 text-white">CTET</option>
                    <option value="Railway" className="bg-gray-800 text-white">Railway</option>
                    <option value="Other" className="bg-gray-800 text-white">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Price (₹) *</label>
                  <input type="number" required value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Duration *</label>
                  <input type="text" required placeholder="e.g. 8 weeks" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Instructor *</label>
                  <input type="text" required value={formData.instructor} onChange={(e) => setFormData({...formData, instructor: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Thumbnail</label>
                <div className="space-y-3">
                  {/* File Upload */}
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="hidden"
                      id="thumbnail-upload"
                    />
                    <label
                      htmlFor="thumbnail-upload"
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {uploading ? 'Uploading...' : 'Upload Thumbnail'}
                    </label>
                  </div>
                  
                  {/* OR Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/10"></div>
                    <span className="text-gray-400 text-sm">OR</span>
                    <div className="flex-1 h-px bg-white/10"></div>
                  </div>
                  
                  {/* URL Input */}
                  <input
                    type="url"
                    placeholder="Enter thumbnail URL"
                    value={formData.thumbnail}
                    onChange={(e) => setFormData({...formData, thumbnail: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                  />
                  
                  {/* Preview */}
                  {formData.thumbnail && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-white/10">
                      <img
                        src={formData.thumbnail}
                        alt="Thumbnail preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23333" width="100" height="100"/%3E%3Ctext fill="%23666" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EInvalid URL%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* Subcategories Section */}
              <div>
                <label className="block text-gray-300 mb-2">Subcategories</label>
                <div className="space-y-3">
                  {/* List of Subcategories */}
                  {formData.subcategories.map((sub, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex-1">
                        <div className="text-white font-medium">{sub.name}</div>
                        {sub.description && (
                          <div className="text-gray-400 text-sm mt-1">{sub.description}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const newSubcategories = formData.subcategories.filter((_, i) => i !== index);
                          setFormData({...formData, subcategories: newSubcategories});
                        }}
                        className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {/* Add Subcategory Form */}
                  {showSubcategoryForm ? (
                    <div className="space-y-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                      <div>
                        <input
                          type="text"
                          value={newSubcategory.name}
                          onChange={(e) => setNewSubcategory({...newSubcategory, name: e.target.value})}
                          placeholder="Subcategory name (e.g., Physics, Math)"
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                          autoFocus
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={newSubcategory.description}
                          onChange={(e) => setNewSubcategory({...newSubcategory, description: e.target.value})}
                          placeholder="Description (optional)"
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (newSubcategory.name.trim()) {
                              setFormData({
                                ...formData,
                                subcategories: [...formData.subcategories, {
                                  name: newSubcategory.name.trim(),
                                  description: newSubcategory.description.trim(),
                                  order: formData.subcategories.length
                                }]
                              });
                              setNewSubcategory({ name: '', description: '' });
                              setShowSubcategoryForm(false);
                            }
                          }}
                          className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewSubcategory({ name: '', description: '' });
                            setShowSubcategoryForm(false);
                          }}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSubcategoryForm(true)}
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Add Subcategory
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={formData.published} onChange={(e) => setFormData({...formData, published: e.target.checked})} className="w-4 h-4" />
                <label className="text-gray-300">Publish immediately</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={creating} className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium disabled:opacity-50">
                  {creating ? 'Creating...' : 'Create Course'}
                </button>
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Edit Course</h2>
            </div>
            <form onSubmit={handleUpdateCourse} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Course Title *</label>
                <input type="text" required value={editData.title || ''} onChange={(e) => setEditData({...editData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Description *</label>
                <textarea required value={editData.description || ''} onChange={(e) => setEditData({...editData, description: e.target.value})} rows="4" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Category *</label>
                  <select required value={editData.category || 'Other'} onChange={(e) => setEditData({...editData, category: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                    <option value="SSC" className="bg-gray-800 text-white">SSC</option>
                    <option value="RPSC" className="bg-gray-800 text-white">RPSC</option>
                    <option value="CTET" className="bg-gray-800 text-white">CTET</option>
                    <option value="Railway" className="bg-gray-800 text-white">Railway</option>
                    <option value="Other" className="bg-gray-800 text-white">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Price ($) *</label>
                  <input type="number" required value={editData.price || ''} onChange={(e) => setEditData({...editData, price: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Duration (weeks) *</label>
                  <input type="number" required value={editData.duration || ''} onChange={(e) => setEditData({...editData, duration: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Instructor *</label>
                  <input type="text" required value={editData.instructor || ''} onChange={(e) => setEditData({...editData, instructor: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Thumbnail</label>
                <div className="space-y-3">
                  {/* File Upload */}
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUploadEdit}
                      className="hidden"
                      id="thumbnail-upload-edit"
                    />
                    <label
                      htmlFor="thumbnail-upload-edit"
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {uploadingEdit ? 'Uploading...' : 'Upload Thumbnail'}
                    </label>
                  </div>
                  
                  {/* OR Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/10"></div>
                    <span className="text-gray-400 text-sm">OR</span>
                    <div className="flex-1 h-px bg-white/10"></div>
                  </div>
                  
                  {/* URL Input */}
                  <input
                    type="url"
                    placeholder="Enter thumbnail URL"
                    value={editData.thumbnail || ''}
                    onChange={(e) => setEditData({...editData, thumbnail: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                  />
                  
                  {/* Preview */}
                  {editData.thumbnail && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-white/10">
                      <img
                        src={editData.thumbnail}
                        alt="Thumbnail preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23333" width="100" height="100"/%3E%3Ctext fill="%23666" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EInvalid URL%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* Subcategories Section */}
              <div>
                <label className="block text-gray-300 mb-2">Subcategories</label>
                <div className="space-y-3">
                  {/* List of Subcategories */}
                  {(editData.subcategories || []).map((sub, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex-1">
                        <div className="text-white font-medium">{sub.name}</div>
                        {sub.description && (
                          <div className="text-gray-400 text-sm mt-1">{sub.description}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const newSubcategories = editData.subcategories.filter((_, i) => i !== index);
                          setEditData({...editData, subcategories: newSubcategories});
                        }}
                        className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {/* Add Subcategory Form */}
                  {showEditSubcategoryForm ? (
                    <div className="space-y-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                      <div>
                        <input
                          type="text"
                          value={newEditSubcategory.name}
                          onChange={(e) => setNewEditSubcategory({...newEditSubcategory, name: e.target.value})}
                          placeholder="Subcategory name (e.g., Physics, Math)"
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                          autoFocus
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={newEditSubcategory.description}
                          onChange={(e) => setNewEditSubcategory({...newEditSubcategory, description: e.target.value})}
                          placeholder="Description (optional)"
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (newEditSubcategory.name.trim()) {
                              setEditData({
                                ...editData,
                                subcategories: [...(editData.subcategories || []), {
                                  name: newEditSubcategory.name.trim(),
                                  description: newEditSubcategory.description.trim(),
                                  order: (editData.subcategories || []).length
                                }]
                              });
                              setNewEditSubcategory({ name: '', description: '' });
                              setShowEditSubcategoryForm(false);
                            }
                          }}
                          className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewEditSubcategory({ name: '', description: '' });
                            setShowEditSubcategoryForm(false);
                          }}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowEditSubcategoryForm(true)}
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Add Subcategory
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={editData.published || false} onChange={(e) => setEditData({...editData, published: e.target.checked})} className="w-4 h-4" />
                <label className="text-gray-300">Published</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={updating} className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium disabled:opacity-50">
                  {updating ? 'Updating...' : 'Update Course'}
                </button>
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Course Details Modal */}
      {showDetailsModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Course Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Course Image */}
              {selectedCourse.thumbnail && (
                <div className="aspect-video rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={selectedCourse.thumbnail}
                    alt={selectedCourse.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Basic Info */}
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">{selectedCourse.title}</h3>
                <p className="text-gray-300">{selectedCourse.description}</p>
              </div>

              {/* Course Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Category</label>
                  <p className="text-white font-semibold capitalize">{selectedCourse.category}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Price</label>
                  <p className="text-white font-semibold">${selectedCourse.price}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Duration</label>
                  <p className="text-white font-semibold">{selectedCourse.duration} weeks</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Instructor</label>
                  <p className="text-white font-semibold">{selectedCourse.instructor}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Status</label>
                  <p className="text-white font-semibold">
                    {selectedCourse.published ? (
                      <span className="text-green-400">Published</span>
                    ) : (
                      <span className="text-yellow-400">Draft</span>
                    )}
                  </p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <label className="text-sm text-gray-400 mb-1 block">Created</label>
                  <p className="text-white font-semibold">
                    {new Date(selectedCourse.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    handleEditCourse(selectedCourse);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Edit Course
                </button>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesManagement;
