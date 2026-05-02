import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  BookOpen,
  X,
  Grid3x3,
  List,
  Calendar,
  FileType,
  ExternalLink,
  FolderOpen,
  Folder,
  Home,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [folderTree, setFolderTree] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);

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
    filterNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, searchQuery, selectedCourse, selectedFolder]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch notes
      const notesRes = await axios.get(`${API_URL}/api/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const notesData = notesRes.data?.data || [];
      setNotes(notesData);

      // Fetch courses
      const coursesRes = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const coursesData = coursesRes.data || [];
      setCourses(coursesData);

      // Fetch categories
      const categoriesRes = await axios.get(`${API_URL}/api/categories`);
      const categoryData = categoriesRes.data?.data || [];
      setCategories(categoryData.map(cat => cat.name));
    } catch (error) {
      console.error('Error fetching data:', error);
      setCategories(['General']); // Fallback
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
          params: { contentType: 'notes' },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setFolderTree(response.data.data || []);
      setSelectedFolder(null);
    } catch (error) {
      console.error('Error fetching folders:', error);
      setFolderTree([]);
    }
  };

  // Toggle folder expansion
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

  // Get all folder IDs recursively (for filtering notes in subfolder)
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

  const filterNotes = () => {
    if (!notes || notes.length === 0) {
      setFilteredNotes([]);
      return;
    }

    let filtered = [...notes];

    // Course filter
    if (selectedCourse !== 'all') {
      filtered = filtered.filter((n) => n.course?._id === selectedCourse || n.courseId === selectedCourse);
    }

    // Folder filter (only when course is selected)
    if (selectedCourse !== 'all' && selectedFolder !== null) {
      if (selectedFolder === 'root') {
        filtered = filtered.filter((n) => !n.folder);
      } else {
        const folderIds = getFolderAndChildIds(folderTree, selectedFolder);
        filtered = filtered.filter((n) => {
          const noteFolderId = n.folder?._id || n.folder;
          return folderIds.includes(noteFolderId);
        });
      }
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((n) => n.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title?.toLowerCase().includes(q) ||
          n.description?.toLowerCase().includes(q) ||
          n.course?.title?.toLowerCase().includes(q) ||
          n.type?.toLowerCase().includes(q)
      );
    }

    setFilteredNotes(filtered);
  };

  const handleDownload = async (note) => {
    try {
      // Check for pdfUrl (correct field name in Note model)
      const downloadUrl = note.pdfUrl || note.fileUrl;
      if (downloadUrl) {
        window.open(downloadUrl, '_blank');
      } else {
        alert('Download link not available');
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file');
    }
  };

  const getFileIcon = (fileType) => {
    const type = fileType?.toLowerCase() || '';
    if (type.includes('pdf')) return '📄';
    if (type.includes('doc') || type.includes('word')) return '📝';
    if (type.includes('ppt') || type.includes('presentation')) return '📊';
    if (type.includes('xls') || type.includes('sheet')) return '📈';
    if (type.includes('zip') || type.includes('rar')) return '📦';
    if (type.includes('image') || type.includes('jpg') || type.includes('png')) return '🖼️';
    return '📁';
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) {
      return `${Math.round(bytes / 1024)} KB`;
    }
    return `${mb.toFixed(2)} MB`;
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="mb-2 text-3xl font-bold text-white md:text-4xl">
          Notes & Materials 📚
        </h1>
        <p className="text-sm text-gray-400 md:text-base">
          Download study materials and course notes
        </p>
      </motion.div>

      {/* Search and Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 space-y-4 md:mb-8"
      >
        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute w-5 h-5 text-gray-400 -translate-y-1/2 left-4 top-1/2" />
            <input
              type="text"
              placeholder="Search notes and materials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-3 pl-12 pr-4 text-white placeholder-gray-500 transition-colors border border-gray-700 bg-gray-800/50 rounded-xl focus:outline-none focus:border-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute text-gray-400 transition-colors -translate-y-1/2 right-4 top-1/2 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="items-center hidden gap-2 p-1 border border-gray-700 md:flex bg-gray-800/50 rounded-xl">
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
        <div className="flex items-center gap-3 pb-2 overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-white transition-colors border border-gray-700 md:hidden bg-gray-800/50 rounded-xl hover:bg-gray-800 shrink-0"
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
              <NotesFolderTreeItem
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

        {/* Category Filter */}
        <div className="flex items-center gap-3 pb-2 overflow-x-auto scrollbar-thin">
          <FolderOpen className="hidden w-5 h-5 text-gray-400 md:block shrink-0" />
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                  : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                    : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Showing {filteredNotes.length} of {notes.length} materials
            {selectedFolder && selectedFolder !== null && (
              <span className="ml-1 text-yellow-400">
                (in {selectedFolder === 'root' ? 'Root' : folderTree.find(f => f._id === selectedFolder)?.name || 'folder'})
              </span>
            )}
          </span>
          {(selectedCourse !== 'all' || selectedCategory !== 'all' || searchQuery || selectedFolder) && (
            <button
              onClick={() => {
                setSelectedCourse('all');
                setSelectedCategory('all');
                setSearchQuery('');
                setSelectedFolder(null);
              }}
              className="text-blue-400 transition-colors hover:text-blue-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </motion.div>


      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 rounded-full border-blue-500/30 border-t-blue-500 animate-spin" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredNotes.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-20 text-center"
        >
          <FolderOpen className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="mb-2 text-xl font-semibold text-gray-400">No materials found</h3>
          <p className="text-gray-500">
            {searchQuery || selectedCourse !== 'all'
              ? 'Try adjusting your filters or search query'
              : 'Study materials will appear here once you enroll in courses'}
          </p>
        </motion.div>
      )}

      {/* Notes Grid/List */}
      {!loading && filteredNotes.length > 0 && (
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
          {filteredNotes.map((note, index) => (
            <NoteCard
              key={note._id}
              note={note}
              index={index}
              viewMode={viewMode}
              onDownload={handleDownload}
              getFileIcon={getFileIcon}
              formatFileSize={formatFileSize}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

// Note Card Component
const NoteCard = ({ note, index, viewMode, onDownload, getFileIcon, formatFileSize }) => {
  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className="p-4 transition-all border group bg-gray-900/80 border-gray-700/50 rounded-xl hover:border-blue-500/50"
      >
        <div className="flex items-start gap-4">
          {/* File Icon */}
          <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 text-2xl rounded-lg md:w-16 md:h-16 bg-gradient-to-br from-blue-600/20 to-purple-600/20 md:text-3xl">
            {getFileIcon(note.fileType)}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-base font-semibold text-white transition-colors md:text-lg line-clamp-1 group-hover:text-blue-400">
                {note.title}
              </h3>
              {note.category && (
                <span className="px-2 py-1 text-xs font-medium text-green-400 rounded-lg bg-green-500/20 whitespace-nowrap shrink-0">
                  {note.category}
                </span>
              )}
            </div>
            <p className="mb-2 text-sm text-gray-400 line-clamp-2">{note.description}</p>

            <div className="flex flex-wrap items-center gap-3 mb-3 text-xs text-gray-500">
              {note.course?.title && (
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {note.course.title}
                </span>
              )}
              {note.fileSize && (
                <span className="flex items-center gap-1">
                  <FileType className="w-3 h-3" />
                  {formatFileSize(note.fileSize)}
                </span>
              )}
              {note.uploadDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(note.uploadDate).toLocaleDateString()}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onDownload(note)}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
              {note.previewUrl && (
                <button
                  onClick={() => window.open(note.previewUrl, '_blank')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Preview
                </button>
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
      className="overflow-hidden transition-all border group bg-gray-900/80 border-gray-700/50 rounded-xl hover:border-blue-500/50"
    >
      {/* File Preview/Icon */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center">
        <div className="text-6xl">
          {getFileIcon(note.fileType)}
        </div>
        {note.fileType && (
          <div className="absolute px-2 py-1 text-xs text-white uppercase rounded top-3 right-3 bg-black/60 backdrop-blur-sm">
            {note.fileType.split('/')[1] || note.fileType}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-base font-semibold text-white transition-colors line-clamp-2 group-hover:text-blue-400">
            {note.title}
          </h3>
          {note.category && (
            <span className="px-2 py-1 text-xs font-medium text-green-400 rounded-lg bg-green-500/20 whitespace-nowrap shrink-0">
              {note.category}
            </span>
          )}
        </div>
        <p className="mb-3 text-sm text-gray-400 line-clamp-2">{note.description}</p>

        {/* Meta Info */}
        <div className="flex items-center justify-between mb-3 text-xs text-gray-500">
          {note.course?.title && (
            <span className="flex items-center gap-1 truncate">
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="truncate">{note.course.title}</span>
            </span>
          )}
          {note.fileSize && (
            <span className="flex items-center gap-1 shrink-0">
              <FileType className="w-3 h-3" />
              {formatFileSize(note.fileSize)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onDownload(note)}
            className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          {note.previewUrl && (
            <button
              onClick={() => window.open(note.previewUrl, '_blank')}
              className="p-2 text-white transition-colors bg-gray-800 rounded-lg hover:bg-gray-700"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Date */}
        {note.uploadDate && (
          <div className="flex items-center gap-1 pt-3 mt-3 text-xs text-gray-500 border-t border-gray-800">
            <Calendar className="w-3 h-3" />
            Added {new Date(note.uploadDate).toLocaleDateString()}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Recursive Folder Tree Component for nested folder display in Notes page
const NotesFolderTreeItem = ({ folders, selectedFolder, expandedFolders, onSelect, onToggle, depth = 0 }) => {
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
                <NotesFolderTreeItem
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

export default Notes;
