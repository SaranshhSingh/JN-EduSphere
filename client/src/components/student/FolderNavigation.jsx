import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Home,
  FileText,
  Video,
  ClipboardList
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

/**
 * FolderNavigation - Reusable folder navigation for student pages
 * Supports unlimited nested folder structure
 */
const FolderNavigation = ({ 
  courseId, 
  contentType = 'mixed', // 'notes', 'videos', 'tests', 'mixed'
  onFolderSelect,
  currentFolderId = null,
  className = ''
}) => {
  const [folders, setFolders] = useState([]);
  const [folderPath, setFolderPath] = useState([]); // Breadcrumb path
  const [loading, setLoading] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState(new Set());

  const fetchFolders = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/api/folders/course/${courseId}/tree`,
        {
          params: { contentType },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setFolders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching folders:', error);
      setFolders([]);
    } finally {
      setLoading(false);
    }
  }, [courseId, contentType]);

  useEffect(() => {
    if (courseId) {
      fetchFolders();
    }
  }, [courseId, fetchFolders]);

  const handleFolderClick = async (folder) => {
    // Update path
    if (folder === null) {
      setFolderPath([]);
      if (onFolderSelect) onFolderSelect(null);
    } else {
      // Build path from folder's ancestors
      const newPath = await buildFolderPath(folder);
      setFolderPath(newPath);
      if (onFolderSelect) onFolderSelect(folder._id);
    }
  };

  const buildFolderPath = async (folder) => {
    const path = [folder];
    let current = folder;
    
    // Traverse up through parents
    while (current.parent) {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/folders/${current.parent}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.data) {
          path.unshift(res.data.data);
          current = res.data.data;
        } else {
          break;
        }
      } catch {
        break;
      }
    }
    
    return path;
  };

  const toggleExpanded = (folderId) => {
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

  const navigateToBreadcrumb = (index) => {
    if (index === -1) {
      // Navigate to root
      setFolderPath([]);
      if (onFolderSelect) onFolderSelect(null);
    } else {
      const newPath = folderPath.slice(0, index + 1);
      setFolderPath(newPath);
      if (onFolderSelect) onFolderSelect(newPath[index]._id);
    }
  };

  const getContentIcon = (type) => {
    switch (type) {
      case 'notes': return <FileText className="w-4 h-4 text-blue-400" />;
      case 'videos': return <Video className="w-4 h-4 text-purple-400" />;
      case 'tests': return <ClipboardList className="w-4 h-4 text-green-400" />;
      default: return <Folder className="w-4 h-4 text-yellow-400" />;
    }
  };

  // Recursive folder tree rendering
  const renderFolderTree = (folderList, depth = 0) => {
    return folderList.map(folder => {
      const isExpanded = expandedFolders.has(folder._id);
      const isSelected = currentFolderId === folder._id;
      const hasChildren = folder.children && folder.children.length > 0;

      return (
        <div key={folder._id} style={{ marginLeft: `${depth * 16}px` }}>
          <div
            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
              isSelected 
                ? 'bg-blue-600/30 border border-blue-500/50' 
                : 'hover:bg-gray-700/50'
            }`}
            onClick={() => handleFolderClick(folder)}
          >
            {hasChildren && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpanded(folder._id);
                }}
                className="p-0.5 hover:bg-gray-600 rounded"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </button>
            )}
            {!hasChildren && <div className="w-5" />}
            
            {isExpanded ? (
              <FolderOpen className="w-5 h-5 text-yellow-400" />
            ) : (
              <Folder className="w-5 h-5 text-yellow-400" />
            )}
            
            <span className={`text-sm flex-1 ${isSelected ? 'text-white font-medium' : 'text-gray-300'}`}>
              {folder.name}
            </span>
            
            {getContentIcon(folder.contentType)}
          </div>

          <AnimatePresence>
            {isExpanded && hasChildren && (
              <div className="transition-all duration-200">
                {renderFolderTree(folder.children, depth + 1)}
              </div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  };

  return (
    <div className={`${className}`}>
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-700 overflow-x-auto">
        <button
          onClick={() => navigateToBreadcrumb(-1)}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors shrink-0 ${
            folderPath.length === 0 
              ? 'bg-blue-600 text-white' 
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          <Home className="w-4 h-4" />
          <span className="text-sm">Root</span>
        </button>

        {folderPath.map((folder, index) => (
          <div key={folder._id} className="flex items-center gap-2 shrink-0">
            <ChevronRight className="w-4 h-4 text-gray-500" />
            <button
              onClick={() => navigateToBreadcrumb(index)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors ${
                index === folderPath.length - 1
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Folder className="w-4 h-4" />
              <span className="text-sm">{folder.name}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Folder Tree */}
      {!loading && folders.length > 0 && (
        <div className="space-y-1 max-h-64 overflow-y-auto pr-2">
          {/* Root option */}
          <motion.div
            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
              currentFolderId === null 
                ? 'bg-blue-600/30 border border-blue-500/50' 
                : 'hover:bg-gray-700/50'
            }`}
            onClick={() => handleFolderClick(null)}
          >
            <div className="w-5" />
            <Home className="w-5 h-5 text-gray-400" />
            <span className={`text-sm ${currentFolderId === null ? 'text-white font-medium' : 'text-gray-300'}`}>
              Root (No Folder)
            </span>
          </motion.div>

          {renderFolderTree(folders)}
        </div>
      )}

      {/* Empty State */}
      {!loading && folders.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <Folder className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No folders available</p>
        </div>
      )}
    </div>
  );
};

export default FolderNavigation;
