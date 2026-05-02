import { useState, useEffect } from 'react';
import { 
  FileText, Search, Plus, Filter, Edit, Trash2, Download, 
  BookOpen, FolderOpen, Eye, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const NotesManagement = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '', 
    description: '', 
    topic: '', 
    courseId: '', 
    subcategory: '',
    pdfUrl: '', 
    category: 'General'
  });

  useEffect(() => {
    fetchNotes();
    fetchCourses();
    fetchCategories();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses`);
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/categories`);
      const categoryData = response.data?.data || [];
      setCategories(categoryData.map(cat => cat.name));
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(['General']); // Fallback to default
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/api/notes/${noteId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchNotes();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const handleUploadNote = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const noteData = {
        title: formData.title,
        description: formData.description,
        topic: formData.topic,
        pdfUrl: formData.pdfUrl,
        category: formData.category || 'General',
        subcategory: formData.subcategory || '',
        order: 0
      };
      
      // Only include courseId if it's not empty
      if (formData.courseId && formData.courseId.trim() !== '') {
        noteData.courseId = formData.courseId;
      }
      
      await axios.post(`${API_URL}/api/notes`, noteData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowUploadModal(false);
      setFormData({ title: '', description: '', topic: '', courseId: '', subcategory: '', pdfUrl: '', category: 'General' });
      fetchNotes();
    } catch (error) {
      console.error('Error uploading note:', error);
      alert('Failed to upload note: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingFile(true);
    const formDataUpload = new FormData();
    formDataUpload.append('pdf', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/api/upload/pdf`,
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      // Extract the file URL from the response
      const uploadedUrl = response.data.data?.fileUrl || response.data.fileUrl;
      setFormData({ ...formData, pdfUrl: uploadedUrl });
      alert('PDF uploaded successfully');
    } catch (error) {
      console.error('Error uploading PDF:', error);
      alert('Failed to upload PDF: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploadingFile(false);
    }
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         note.topic?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = filterCourse === 'all' || note.courseId === filterCourse;
    const matchesCategory = filterCategory === 'all' || note.category === filterCategory;
    return matchesSearch && matchesCourse && matchesCategory;
  });

  const stats = {
    total: notes.length,
    topics: [...new Set(notes.map(n => n.topic))].length,
    courses: [...new Set(notes.map(n => n.courseId))].length,
    categories: [...new Set(notes.map(n => n.category))].filter(Boolean).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Notes Management</h1>
            <p className="text-gray-400">Manage all course notes and study materials</p>
          </div>
        </div>
        <button 
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Upload Note
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Notes</p>
              <h3 className="text-3xl font-bold text-white">{stats.total}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Topics</p>
              <h3 className="text-3xl font-bold text-white">{stats.topics}</h3>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10">
              <FolderOpen className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Courses</p>
              <h3 className="text-3xl font-bold text-white">{stats.courses}</h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10">
              <BookOpen className="w-6 h-6 text-green-400" />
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
              placeholder="Search notes by title or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#0F62FE]/50"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="flex-1 sm:flex-none bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
                style={{colorScheme: 'dark'}}
              >
                <option value="all" className="bg-gray-800 text-white">All Courses</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id} className="bg-gray-800 text-white">{course.title}</option>
                ))}
              </select>
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
              style={{colorScheme: 'dark'}}
            >
              <option value="all" className="bg-gray-800 text-white">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-gray-800 text-white">{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Notes Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No notes found</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Title</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Topic</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Course</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Uploaded</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredNotes.map((note) => (
                    <tr key={note._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-blue-500/10">
                            <FileText className="w-5 h-5 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium">{note.title}</p>
                            <p className="text-gray-400 text-sm">{note.description?.substring(0, 50)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-purple-500/10 text-purple-400 text-xs font-medium rounded-full">
                          {note.topic || 'General'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                          {note.category || 'General'}
                        </span>
                      </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300">{note.courseName || 'Unknown'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-300 text-sm">PDF</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">
                        {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => window.open(note.pdfUrl, '_blank')}
                          className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => window.open(note.pdfUrl, '_blank')}
                          className="p-2 hover:bg-green-500/10 text-green-400 rounded-lg transition-colors"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteNote(note._id)}
                          className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden space-y-4 p-4">
              {filteredNotes.map((note) => (
                <div key={note._id} className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 shrink-0">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium mb-1">{note.title}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{note.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 bg-purple-500/10 text-purple-400 text-xs font-medium rounded-full">
                      {note.topic || 'General'}
                    </span>
                    <span className="px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                      {note.category || 'General'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">{note.course?.title || 'Unknown'}</span>
                    <span className="text-gray-500">
                      {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  
                  <div className="flex gap-2 pt-2 border-t border-white/10">
                    <button 
                      onClick={() => window.open(note.pdfUrl, '_blank')}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm">View</span>
                    </button>
                    <button 
                      onClick={() => window.open(note.pdfUrl, '_blank')}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span className="text-sm">Download</span>
                    </button>
                    <button 
                      onClick={() => handleDeleteNote(note._id)}
                      className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Upload Note Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-lg my-8">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Upload Note</h2>
            </div>
            <form onSubmit={handleUploadNote} className="p-6 space-y-4 max-h-[calc(100vh-12rem)] overflow-y-auto">
              <div>
                <label className="block text-gray-300 mb-2">Note Title *</label>
                <input type="text" required value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Description</label>
                <textarea value={formData.description || ''} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Course *</label>
                <select value={formData.courseId || ''} onChange={(e) => setFormData({...formData, courseId: e.target.value, subcategory: ''})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                  <option value="" className="bg-gray-800 text-white">Select Course</option>
                  {courses.map(c => <option key={c._id} value={c._id} className="bg-gray-800 text-white">{c.title}</option>)}
                </select>
              </div>
              {formData.courseId && courses.find(c => c._id === formData.courseId)?.subcategories?.length > 0 && (
                <div>
                  <label className="block text-gray-300 mb-2">Subcategory</label>
                  <select value={formData.subcategory || ''} onChange={(e) => setFormData({...formData, subcategory: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                    <option value="" className="bg-gray-800 text-white">No Subcategory</option>
                    {courses.find(c => c._id === formData.courseId)?.subcategories?.map((sub, idx) => (
                      <option key={idx} value={sub.name} className="bg-gray-800 text-white">{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-gray-300 mb-2">Topic *</label>
                <input type="text" required value={formData.topic || ''} onChange={(e) => setFormData({...formData, topic: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Category *</label>
                <div className="flex gap-2">
                  <select required value={formData.category || 'General'} onChange={(e) => setFormData({...formData, category: e.target.value})} className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                    {categories.map(cat => <option key={cat} value={cat} className="bg-gray-800 text-white">{cat}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/categories')}
                    className="px-4 py-2.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-lg transition-colors whitespace-nowrap"
                    title="Manage Categories"
                  >
                    + New
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">PDF Document</label>
                <div className="space-y-3">
                  {/* File Upload */}
                  <div>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <label
                      htmlFor="pdf-upload"
                      className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {uploadingFile ? 'Uploading PDF...' : 'Upload PDF File'}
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
                    placeholder="Enter PDF URL"
                    value={formData.pdfUrl || ''}
                    onChange={(e) => setFormData({...formData, pdfUrl: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium disabled:opacity-50">
                  {uploading ? 'Uploading...' : 'Upload Note'}
                </button>
                <button type="button" onClick={() => setShowUploadModal(false)} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium">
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

export default NotesManagement;
