import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Folder, FolderPlus, ArrowLeft, ChevronRight, Edit, Trash2, 
  FileText, Video, ClipboardList, Plus, MoreVertical, Move,
  Copy, FolderOpen, Home, Search, RefreshCw
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';
import ImportContentModal from '../../components/admin/ImportContentModal';

const FolderManagement = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [notes, setNotes] = useState([]);
  const [videos, setVideos] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddContentModal, setShowAddContentModal] = useState(false);
  
  // Form data
  const [folderForm, setFolderForm] = useState({ name: '', description: '', contentType: 'mixed' });
  const [editItem, setEditItem] = useState(null);
  const [moveItem, setMoveItem] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [targetCourse, setTargetCourse] = useState('');
  const [targetFolder, setTargetFolder] = useState(null);
  const [allFolders, setAllFolders] = useState([]);
  
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchCourse();
    fetchFolderContents();
    fetchAllCourses();
  }, [courseId]);

  useEffect(() => {
    fetchFolderContents();
  }, [currentFolder]);

  const fetchCourse = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/${courseId}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchAllCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses`);
      setAllCourses(response.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchFolderContents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (currentFolder) {
        // Fetch folder contents
        const response = await axios.get(`${API_URL}/api/folders/${currentFolder}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFolders(response.data.data.children || []);
        setNotes(response.data.data.notes || []);
        setVideos(response.data.data.videos || []);
        setTests(response.data.data.tests || []);
        
        // Fetch breadcrumb
        const breadcrumbRes = await axios.get(`${API_URL}/api/folders/${currentFolder}/breadcrumb`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBreadcrumb(breadcrumbRes.data.data || []);
      } else {
        // Fetch root folders
        const response = await axios.get(`${API_URL}/api/folders/course/${courseId}?parentId=null`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFolders(response.data.data || []);
        
        // Fetch root level content
        const notesRes = await axios.get(`${API_URL}/api/notes?courseId=${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const rootNotes = (notesRes.data.data || []).filter(n => !n.folder);
        setNotes(rootNotes);
        
        const videosRes = await axios.get(`${API_URL}/api/videos?courseId=${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const rootVideos = (videosRes.data.data || videosRes.data || []).filter(v => !v.folder);
        setVideos(rootVideos);
        
        const testsRes = await axios.get(`${API_URL}/api/tests?courseId=${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const rootTests = (testsRes.data.data || []).filter(t => !t.folder);
        setTests(rootTests);
        
        setBreadcrumb([]);
      }
    } catch (error) {
      console.error('Error fetching folder contents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/folders`, {
        name: folderForm.name,
        description: folderForm.description,
        contentType: folderForm.contentType,
        courseId: courseId,
        parentId: currentFolder || null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowCreateFolderModal(false);
      setFolderForm({ name: '', description: '', contentType: 'mixed' });
      fetchFolderContents();
      alert('Folder created successfully!');
    } catch (error) {
      console.error('Error creating folder:', error);
      alert('Failed to create folder');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = editItem.type === 'folder' 
        ? `${API_URL}/api/folders/${editItem._id}`
        : editItem.type === 'note'
        ? `${API_URL}/api/notes/${editItem._id}`
        : editItem.type === 'video'
        ? `${API_URL}/api/videos/${editItem._id}`
        : `${API_URL}/api/tests/${editItem._id}`;
      
      await axios.put(endpoint, { 
        title: editItem.title || editItem.name,
        name: editItem.name,
        description: editItem.description 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowEditModal(false);
      setEditItem(null);
      fetchFolderContents();
      alert('Updated successfully!');
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteItem = async (item, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    try {
      const token = localStorage.getItem('token');
      const endpoint = type === 'folder' 
        ? `${API_URL}/api/folders/${item._id}?deleteContents=true`
        : type === 'note'
        ? `${API_URL}/api/notes/${item._id}`
        : type === 'video'
        ? `${API_URL}/api/videos/${item._id}`
        : `${API_URL}/api/tests/${item._id}`;
      
      await axios.delete(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchFolderContents();
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`);
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete');
    }
  };

  const handleMoveFolder = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/folders/${moveItem._id}/move`, {
        newParentId: targetFolder || 'null'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowMoveModal(false);
      setMoveItem(null);
      setTargetFolder(null);
      fetchFolderContents();
      alert('Folder moved successfully!');
    } catch (error) {
      console.error('Error moving folder:', error);
      alert(error.response?.data?.message || 'Failed to move folder');
    } finally {
      setActionLoading(false);
    }
  };

  const handleImportFolder = async (folderId) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/folders/${folderId}/import`, {
        targetCourseId: targetCourse,
        targetParentId: currentFolder || null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowImportModal(false);
      setTargetCourse('');
      fetchFolderContents();
      alert('Folder imported successfully!');
    } catch (error) {
      console.error('Error importing folder:', error);
      alert('Failed to import folder');
    } finally {
      setActionLoading(false);
    }
  };

  const navigateToFolder = (folderId) => {
    setCurrentFolder(folderId);
  };

  const navigateBack = () => {
    if (breadcrumb.length > 1) {
      setCurrentFolder(breadcrumb[breadcrumb.length - 2]._id);
    } else {
      setCurrentFolder(null);
    }
  };

  const navigateToRoot = () => {
    setCurrentFolder(null);
  };

  const openEditModal = (item, type) => {
    setEditItem({ ...item, type });
    setShowEditModal(true);
  };

  const openMoveModal = (folder) => {
    setMoveItem(folder);
    fetchAllFoldersForMove();
    setShowMoveModal(true);
  };

  const fetchAllFoldersForMove = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/folders/course/${courseId}/tree`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllFolders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  };

  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'notes': return <FileText className="w-4 h-4 text-blue-400" />;
      case 'videos': return <Video className="w-4 h-4 text-purple-400" />;
      case 'tests': return <ClipboardList className="w-4 h-4 text-green-400" />;
      default: return <Folder className="w-4 h-4 text-yellow-400" />;
    }
  };

  const filteredFolders = folders.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredNotes = notes.filter(n => 
    n.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredVideos = videos.filter(v => 
    v.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredTests = tests.filter(t => 
    t.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && !course) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/courses')}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{course?.title || 'Course'}</h1>
            <p className="text-gray-400 text-sm">Manage folders and content</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => fetchFolderContents()}
            className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={() => setShowCreateFolderModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            New Folder
          </button>
          <button
            onClick={() => setShowAddContentModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Content
          </button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm bg-white/5 p-3 rounded-lg overflow-x-auto">
        <button 
          onClick={navigateToRoot}
          className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
        >
          <Home className="w-4 h-4" />
          Root
        </button>
        {breadcrumb.map((item, index) => (
          <div key={item._id} className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-gray-500" />
            <button
              onClick={() => navigateToFolder(item._id)}
              className={`hover:text-blue-300 transition-colors whitespace-nowrap ${
                index === breadcrumb.length - 1 ? 'text-white font-medium' : 'text-gray-400'
              }`}
            >
              {item.name}
            </button>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search folders and content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full py-3 pl-12 pr-4 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Folders Grid */}
      {filteredFolders.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-yellow-400" />
            Folders ({filteredFolders.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFolders.map(folder => (
              <div 
                key={folder._id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <button
                    onClick={() => navigateToFolder(folder._id)}
                    className="flex items-center gap-3 flex-1 text-left"
                  >
                    <div className="p-2 rounded-lg" style={{ backgroundColor: folder.color + '20' }}>
                      <Folder className="w-6 h-6" style={{ color: folder.color }} />
                    </div>
                    <div>
                      <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                        {folder.name}
                      </h3>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                        {getContentTypeIcon(folder.contentType)}
                        {folder.contentType}
                      </p>
                    </div>
                  </button>
                  <div className="relative">
                    <button 
                      className="p-1 hover:bg-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        const menu = e.currentTarget.nextElementSibling;
                        menu.classList.toggle('hidden');
                      }}
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    <div className="hidden absolute right-0 mt-1 w-40 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10">
                      <button
                        onClick={() => openEditModal(folder, 'folder')}
                        className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-white/10 flex items-center gap-2"
                      >
                        <Edit className="w-4 h-4" /> Rename
                      </button>
                      <button
                        onClick={() => openMoveModal(folder)}
                        className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-white/10 flex items-center gap-2"
                      >
                        <Move className="w-4 h-4" /> Move
                      </button>
                      <button
                        onClick={() => handleDeleteItem(folder, 'folder')}
                        className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-white/10 flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
                {folder.description && (
                  <p className="text-xs text-gray-500 line-clamp-2">{folder.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {filteredNotes.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            Notes ({filteredNotes.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNotes.map(note => (
              <div 
                key={note._id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/20">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{note.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{note.category || 'General'}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(note, 'note')}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Edit className="w-4 h-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(note, 'note')}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {filteredVideos.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Video className="w-5 h-5 text-purple-400" />
            Videos ({filteredVideos.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVideos.map(video => (
              <div 
                key={video._id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-purple-500/50 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/20">
                      <Video className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{video.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{video.duration || 0} min</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(video, 'video')}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Edit className="w-4 h-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(video, 'video')}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tests */}
      {filteredTests.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-green-400" />
            Tests ({filteredTests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTests.map(test => (
              <div 
                key={test._id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-green-500/50 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-500/20">
                      <ClipboardList className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{test.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{test.questions?.length || 0} questions</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => navigate(`/admin/tests/${test._id}/edit`)}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Edit className="w-4 h-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(test, 'test')}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredFolders.length === 0 && filteredNotes.length === 0 && 
       filteredVideos.length === 0 && filteredTests.length === 0 && (
        <div className="text-center py-16">
          <FolderOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-400 mb-2">This folder is empty</h3>
          <p className="text-gray-500 mb-6">Create folders or add content to get started</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              Create Folder
            </button>
            <button
              onClick={() => setShowAddContentModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Content
            </button>
          </div>
        </div>
      )}

      {/* Create Folder Modal */}
      {showCreateFolderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Create New Folder</h2>
            <form onSubmit={handleCreateFolder}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Folder Name *</label>
                  <input
                    type="text"
                    required
                    value={folderForm.name}
                    onChange={(e) => setFolderForm({ ...folderForm, name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    placeholder="Enter folder name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Description</label>
                  <textarea
                    value={folderForm.description}
                    onChange={(e) => setFolderForm({ ...folderForm, description: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    placeholder="Enter description"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Content Type</label>
                  <select
                    value={folderForm.contentType}
                    onChange={(e) => setFolderForm({ ...folderForm, contentType: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="mixed">Mixed (All types)</option>
                    <option value="notes">Notes Only</option>
                    <option value="videos">Videos Only</option>
                    <option value="tests">Tests Only</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateFolderModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {actionLoading ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              Edit {editItem.type.charAt(0).toUpperCase() + editItem.type.slice(1)}
            </h2>
            <form onSubmit={handleEditItem}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    {editItem.type === 'folder' ? 'Folder Name' : 'Title'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editItem.type === 'folder' ? editItem.name : editItem.title}
                    onChange={(e) => setEditItem({ 
                      ...editItem, 
                      [editItem.type === 'folder' ? 'name' : 'title']: e.target.value 
                    })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Description</label>
                  <textarea
                    value={editItem.description || ''}
                    onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); setEditItem(null); }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Move Modal */}
      {showMoveModal && moveItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Move Folder</h2>
            <p className="text-gray-400 mb-4">Select destination for "{moveItem.name}"</p>
            <form onSubmit={handleMoveFolder}>
              <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
                <button
                  type="button"
                  onClick={() => setTargetFolder(null)}
                  className={`w-full p-3 rounded-lg text-left flex items-center gap-2 ${
                    targetFolder === null ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span className="text-white">Root (No parent)</span>
                </button>
                {allFolders.filter(f => f._id !== moveItem._id).map(folder => (
                  <button
                    key={folder._id}
                    type="button"
                    onClick={() => setTargetFolder(folder._id)}
                    className={`w-full p-3 rounded-lg text-left flex items-center gap-2 ${
                      targetFolder === folder._id ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                    style={{ marginLeft: folder.depth * 16 }}
                  >
                    <Folder className="w-4 h-4" style={{ color: folder.color }} />
                    <span className="text-white">{folder.name}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setShowMoveModal(false); setMoveItem(null); }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {actionLoading ? 'Moving...' : 'Move Here'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Content Modal */}
      {showAddContentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Add Content</h2>
            <p className="text-gray-400 mb-6">What would you like to add to this folder?</p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowAddContentModal(false);
                  navigate(`/admin/notes?courseId=${courseId}&folderId=${currentFolder || ''}`);
                }}
                className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center gap-4 transition-colors"
              >
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-400" />
                </div>
                <div className="text-left">
                  <h3 className="text-white font-medium">Add Notes</h3>
                  <p className="text-gray-400 text-sm">Upload PDF documents and study materials</p>
                </div>
              </button>
              <button
                onClick={() => {
                  setShowAddContentModal(false);
                  navigate(`/admin/videos?courseId=${courseId}&folderId=${currentFolder || ''}`);
                }}
                className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center gap-4 transition-colors"
              >
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Video className="w-6 h-6 text-purple-400" />
                </div>
                <div className="text-left">
                  <h3 className="text-white font-medium">Add Videos</h3>
                  <p className="text-gray-400 text-sm">Upload videos or add YouTube links</p>
                </div>
              </button>
              <button
                onClick={() => {
                  setShowAddContentModal(false);
                  navigate(`/admin/tests/create?courseId=${courseId}&folderId=${currentFolder || ''}`);
                }}
                className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center gap-4 transition-colors"
              >
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <ClipboardList className="w-6 h-6 text-green-400" />
                </div>
                <div className="text-left">
                  <h3 className="text-white font-medium">Add Test</h3>
                  <p className="text-gray-400 text-sm">Create quiz or test series</p>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowAddContentModal(false)}
              className="w-full mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Import Modal */}
      <ImportContentModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        targetCourseId={courseId}
        onImportComplete={fetchFolderContents}
      />
    </div>
  );
};

export default FolderManagement;
