import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  X,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Copy,
  ArrowRight,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

/**
 * ImportContentModal - Modal for importing/duplicating folders between courses
 */
const ImportContentModal = ({ 
  isOpen, 
  onClose, 
  targetCourseId,
  onImportComplete 
}) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [targetFolder, setTargetFolder] = useState(null);
  const [targetFolders, setTargetFolders] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [step, setStep] = useState(1); // 1: Select source, 2: Select target, 3: Confirm
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter out the target course from the list
      const filteredCourses = (response.data || []).filter(
        c => c._id !== targetCourseId
      );
      setCourses(filteredCourses);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, [targetCourseId]);

  const fetchTargetFolders = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/api/folders/course/${targetCourseId}/tree`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setTargetFolders(response.data.data || []);
    } catch (err) {
      console.error('Error fetching target folders:', err);
    }
  }, [targetCourseId]);

  useEffect(() => {
    if (isOpen) {
      fetchCourses();
      fetchTargetFolders();
      setStep(1);
      setSelectedCourse(null);
      setSelectedFolder(null);
      setTargetFolder(null);
      setError('');
      setSuccess('');
    }
  }, [isOpen, fetchCourses, fetchTargetFolders]);

  const fetchFolders = async (courseId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/api/folders/course/${courseId}/tree`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setFolders(response.data.data || []);
    } catch (err) {
      console.error('Error fetching folders:', err);
      setError('Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setSelectedFolder(null);
    fetchFolders(course._id);
  };

  const toggleExpand = (folderId) => {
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

  const handleImport = async () => {
    if (!selectedFolder) {
      setError('Please select a folder to import');
      return;
    }

    try {
      setImporting(true);
      setError('');
      const token = localStorage.getItem('token');
      
      await axios.post(
        `${API_URL}/api/folders/${selectedFolder._id}/import`,
        {
          targetCourseId,
          targetParentId: targetFolder
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess('Content imported successfully!');
      setTimeout(() => {
        if (onImportComplete) onImportComplete();
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Import error:', error);
      setError(error.response?.data?.message || 'Failed to import content');
    } finally {
      setImporting(false);
    }
  };

  // Render folder tree recursively
  const renderFolderTree = (folderList, depth = 0, isSource = true) => {
    const selectedId = isSource ? selectedFolder?._id : targetFolder;
    
    return folderList.map(folder => {
      const isExpanded = expandedFolders.has(folder._id);
      const isSelected = selectedId === folder._id;
      const hasChildren = folder.children && folder.children.length > 0;

      return (
        <div key={folder._id} style={{ marginLeft: `${depth * 16}px` }}>
          <div
            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
              isSelected 
                ? 'bg-blue-600/30 border border-blue-500/50' 
                : 'hover:bg-gray-700/50'
            }`}
            onClick={() => isSource ? setSelectedFolder(folder) : setTargetFolder(folder._id)}
          >
            {hasChildren && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(folder._id);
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

            {isSelected && (
              <Check className="w-4 h-4 text-blue-400" />
            )}
          </div>

          <AnimatePresence>
            {isExpanded && hasChildren && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                {renderFolderTree(folder.children, depth + 1, isSource)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-600/20">
                <Copy className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Import Content</h2>
                <p className="text-sm text-gray-400">
                  Duplicate folders and content from another course
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center justify-center gap-4 p-4 border-b border-gray-800">
            {[
              { num: 1, label: 'Select Source' },
              { num: 2, label: 'Select Destination' },
              { num: 3, label: 'Confirm' }
            ].map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    step >= s.num
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-sm ${step >= s.num ? 'text-white' : 'text-gray-500'}`}>
                  {s.label}
                </span>
                {i < 2 && <ArrowRight className="w-4 h-4 text-gray-600 mx-2" />}
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="p-6 max-h-[50vh] overflow-y-auto">
            {/* Error/Success Messages */}
            {error && (
              <div className="flex items-center gap-2 p-3 mb-4 text-red-400 rounded-lg bg-red-500/20">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 p-3 mb-4 text-green-400 rounded-lg bg-green-500/20">
                <Check className="w-5 h-5" />
                <span>{success}</span>
              </div>
            )}

            {/* Step 1: Select Source Course and Folder */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-300">
                    Select Source Course
                  </label>
                  <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto p-2">
                    {loading ? (
                      <div className="col-span-2 flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                      </div>
                    ) : courses.length === 0 ? (
                      <p className="col-span-2 text-center text-gray-500 py-8">
                        No other courses available
                      </p>
                    ) : (
                      courses.map(course => (
                        <button
                          key={course._id}
                          onClick={() => handleCourseSelect(course)}
                          className={`p-3 rounded-lg text-left transition-all ${
                            selectedCourse?._id === course._id
                              ? 'bg-blue-600/30 border border-blue-500'
                              : 'bg-gray-800 border border-gray-700 hover:border-gray-600'
                          }`}
                        >
                          <p className="font-medium text-white truncate">{course.title}</p>
                          <p className="text-xs text-gray-400 truncate">{course.category}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {selectedCourse && (
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-300">
                      Select Folder to Import
                    </label>
                    <div className="p-4 bg-gray-800/50 rounded-xl max-h-48 overflow-y-auto">
                      {loading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                        </div>
                      ) : folders.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">
                          No folders in this course
                        </p>
                      ) : (
                        renderFolderTree(folders, 0, true)
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Select Target Location */}
            {step === 2 && (
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-300">
                  Select Destination (optional - leave empty for root)
                </label>
                <div className="p-4 bg-gray-800/50 rounded-xl max-h-64 overflow-y-auto">
                  <button
                    onClick={() => setTargetFolder(null)}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg mb-2 transition-all ${
                      targetFolder === null
                        ? 'bg-blue-600/30 border border-blue-500'
                        : 'hover:bg-gray-700/50'
                    }`}
                  >
                    <Folder className="w-5 h-5 text-gray-400" />
                    <span className="text-white">Root (No parent folder)</span>
                    {targetFolder === null && <Check className="w-4 h-4 text-blue-400 ml-auto" />}
                  </button>
                  
                  {targetFolders.length > 0 && renderFolderTree(targetFolders, 0, false)}
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-800/50 rounded-xl">
                  <h4 className="font-medium text-white mb-3">Import Summary</h4>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 w-24">Source:</span>
                      <div>
                        <p className="text-white">{selectedCourse?.title}</p>
                        <p className="text-blue-400 flex items-center gap-1">
                          <Folder className="w-3 h-3" />
                          {selectedFolder?.name}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 w-24">Destination:</span>
                      <p className="text-white">
                        {targetFolder ? 'Inside selected folder' : 'Root level'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                  <p className="text-sm text-yellow-400">
                    <strong>Note:</strong> This will create a copy of the folder and all its contents 
                    (subfolders, notes, videos, tests). Original content will not be affected.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-700">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : onClose()}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              {step > 1 ? 'Back' : 'Cancel'}
            </button>

            <div className="flex gap-3">
              {step < 3 ? (
                <button
                  onClick={() => {
                    if (step === 1 && !selectedFolder) {
                      setError('Please select a folder to import');
                      return;
                    }
                    setError('');
                    setStep(step + 1);
                  }}
                  disabled={step === 1 && !selectedFolder}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                    step === 1 && !selectedFolder
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleImport}
                  disabled={importing}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {importing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Import Content
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ImportContentModal;
