import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Clock,
  FileQuestion,
  Award,
  TrendingUp,
  X,
  Play,
  BookOpen,
  Folder,
  FolderOpen,
  ChevronRight,
  Home,
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const Tests = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Navigation state from URL
  const courseId = searchParams.get('course') || '';
  const folderId = searchParams.get('folder') || '';
  
  // Data state
  const [courses, setCourses] = useState([]);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [folderContents, setFolderContents] = useState({ folders: [], tests: [] });
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch enrolled courses on mount
  useEffect(() => {
    fetchCourses();
  }, []);

  // Fetch folder contents when course or folder changes
  useEffect(() => {
    if (courseId) {
      fetchFolderContents();
    } else {
      setFolderContents({ folders: [], tests: [] });
      setBreadcrumb([]);
      setCurrentCourse(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, folderId, courses]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/courses/enrolled`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const coursesData = response.data.data || response.data || [];
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFolderContents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Find current course from courses list
      const course = courses.find(c => c._id === courseId);
      if (course) setCurrentCourse(course);

      if (folderId) {
        // Fetch specific folder contents
        const response = await axios.get(`${API_URL}/api/folders/${folderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const folder = response.data.data || response.data;
        
        setFolderContents({
          folders: folder.children || [],
          tests: folder.tests || []
        });
        
        // Build breadcrumb from folder path
        buildBreadcrumb(folder);
      } else {
        // Fetch course root folders and tests
        const [foldersRes, testsRes] = await Promise.all([
          axios.get(`${API_URL}/api/folders/course/${courseId}`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_URL}/api/tests?course=${courseId}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        
        // Get only root folders (no parent)
        const allFolders = foldersRes.data.data || foldersRes.data || [];
        const rootFolders = allFolders.filter(f => !f.parent);
        
        // Get tests at course root (no folder)
        const allTests = testsRes.data.data || testsRes.data || [];
        const rootTests = allTests.filter(t => !t.folder);
        
        setFolderContents({
          folders: rootFolders,
          tests: rootTests
        });
        setBreadcrumb([]);
      }
    } catch (error) {
      console.error('Error fetching folder contents:', error);
      setFolderContents({ folders: [], tests: [] });
    } finally {
      setLoading(false);
    }
  };

  const buildBreadcrumb = async (folder) => {
    if (!folder.path) {
      setBreadcrumb([{ _id: folder._id, name: folder.name }]);
      return;
    }
    
    // Path contains folder IDs from root to current
    const pathParts = folder.path.split('/').filter(Boolean);
    const crumbs = [];
    
    try {
      const token = localStorage.getItem('token');
      // Fetch each folder in path to get names
      for (const id of pathParts) {
        const res = await axios.get(`${API_URL}/api/folders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const f = res.data.data || res.data;
        crumbs.push({ _id: f._id, name: f.name });
      }
    } catch (err) {
      // Fallback: just use current folder
      crumbs.push({ _id: folder._id, name: folder.name });
    }
    
    setBreadcrumb(crumbs);
  };

  const handleCourseSelect = (course) => {
    setSearchParams({ course: course._id });
  };

  const handleFolderSelect = (folder) => {
    setSearchParams({ course: courseId, folder: folder._id });
  };

  const handleBreadcrumbClick = (crumb, index) => {
    if (index === -1) {
      // Course root
      setSearchParams({ course: courseId });
    } else {
      setSearchParams({ course: courseId, folder: crumb._id });
    }
  };

  const handleBackToCourses = () => {
    setSearchParams({});
  };

  // Filter items by search
  const filteredFolders = folderContents.folders.filter(f =>
    f.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredTests = folderContents.tests.filter(t =>
    t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen p-6 md:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Test Series 📝
        </h1>
        <p className="text-gray-400">
          Browse your courses and access tests organized in folders
        </p>
      </motion.div>

      {/* Breadcrumb Navigation */}
      {courseId && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 flex-wrap bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3">
            <button
              onClick={handleBackToCourses}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Courses</span>
            </button>
            
            <ChevronRight className="w-4 h-4 text-gray-600" />
            
            <button
              onClick={() => handleBreadcrumbClick(null, -1)}
              className={`text-sm ${!folderId ? 'text-blue-400 font-medium' : 'text-gray-400 hover:text-white'} transition-colors`}
            >
              {currentCourse?.title || 'Course'}
            </button>

            {breadcrumb.map((crumb, idx) => (
              <span key={crumb._id} className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-gray-600" />
                <button
                  onClick={() => handleBreadcrumbClick(crumb, idx)}
                  className={`text-sm ${idx === breadcrumb.length - 1 ? 'text-blue-400 font-medium' : 'text-gray-400 hover:text-white'} transition-colors`}
                >
                  {crumb.name}
                </button>
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={courseId ? "Search folders and tests..." : "Search courses..."}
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
      </motion.div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Course Selection View */}
      {!loading && !courseId && (
        <AnimatePresence mode="wait">
          <motion.div
            key="courses"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {courses.length === 0 ? (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">No enrolled courses</h3>
                <p className="text-gray-500">Enroll in courses to access their tests</p>
                <button
                  onClick={() => navigate('/courses')}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Browse Courses
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-gray-300 mb-4">Select a Course</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses
                    .filter(c => c.title?.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((course, index) => (
                      <CourseCard
                        key={course._id}
                        course={course}
                        index={index}
                        onClick={() => handleCourseSelect(course)}
                      />
                    ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Folder Contents View */}
      {!loading && courseId && (
        <AnimatePresence mode="wait">
          <motion.div
            key="contents"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {filteredFolders.length === 0 && filteredTests.length === 0 ? (
              <div className="text-center py-20">
                <Folder className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  {searchQuery ? 'No matches found' : 'This folder is empty'}
                </h3>
                <p className="text-gray-500">
                  {searchQuery ? 'Try a different search term' : 'Tests and subfolders will appear here'}
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Folders Section */}
                {filteredFolders.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
                      <Folder className="w-5 h-5 text-yellow-400" />
                      Folders ({filteredFolders.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredFolders.map((folder, index) => (
                        <FolderCard
                          key={folder._id}
                          folder={folder}
                          index={index}
                          onClick={() => handleFolderSelect(folder)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Tests Section */}
                {filteredTests.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
                      <FileQuestion className="w-5 h-5 text-blue-400" />
                      Tests ({filteredTests.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredTests.map((test, index) => (
                        <TestCard key={test._id} test={test} index={index} navigate={navigate} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

// Course Card Component
const CourseCard = ({ course, index, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer group relative bg-linear-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 bg-linear-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shrink-0">
          <BookOpen className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-white mb-1 line-clamp-2 group-hover:text-blue-400 transition-colors">
            {course.title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-2">{course.description}</p>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
      </div>
    </motion.div>
  );
};

// Folder Card Component
const FolderCard = ({ folder, index, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer group bg-linear-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-xl border border-gray-700/50 rounded-xl p-4 hover:border-yellow-500/50 transition-all duration-300"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-linear-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg flex items-center justify-center group-hover:bg-yellow-500/30 transition-colors">
          <FolderOpen className="w-5 h-5 text-yellow-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-medium truncate group-hover:text-yellow-400 transition-colors">
            {folder.name}
          </h4>
          {folder.description && (
            <p className="text-gray-500 text-xs truncate">{folder.description}</p>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
      </div>
    </motion.div>
  );
};

// Test Card Component
const TestCard = ({ test, index, navigate }) => {
  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: 'text-green-400 bg-green-500/20 border-green-500/30',
      medium: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30',
      hard: 'text-red-400 bg-red-500/20 border-red-500/30',
    };
    return colors[difficulty?.toLowerCase()] || 'text-gray-400 bg-gray-500/20 border-gray-500/30';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -8 }}
      className="group relative bg-linear-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
            {test.title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-2 mb-3">{test.description}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <FileQuestion className="w-4 h-4" />
            <span>{test.totalQuestions || test.questions?.length || 0} Questions</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{test.duration || 60} min</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Award className="w-4 h-4" />
            <span>{test.totalMarks || 100} Marks</span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(test.difficulty)}`}
          >
            {test.difficulty || 'Medium'}
          </span>
        </div>

        {/* Marking Scheme Indicators */}
        {test.markingScheme && (
          <div className="flex items-center gap-3 text-xs pt-2 border-t border-gray-700/50">
            <span className="text-green-400">+{test.markingScheme.correctMarks || 1}</span>
            {test.markingScheme.wrongMarks > 0 ? (
              <span className="text-red-400">-{test.markingScheme.wrongMarks}</span>
            ) : (
              <span className="text-gray-500">No negative</span>
            )}
          </div>
        )}
      </div>

      {/* Category Badge */}
      {test.category && (
        <div className="mb-4">
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full border border-blue-500/30">
            {test.category}
          </span>
        </div>
      )}

      {/* Progress (if attempted) */}
      {test.attempted && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Last Score: {test.lastScore || 0}%</span>
            <TrendingUp className="w-4 h-4 text-green-400" />
          </div>
          <div className="w-full bg-gray-700/50 rounded-full h-2">
            <div
              className="bg-linear-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${test.lastScore || 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Action Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(`/tests/${test._id}`)}
        className="w-full py-3 bg-linear-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
      >
        <Play className="w-4 h-4" />
        {test.attempted ? 'Retake Test' : 'Start Test'}
      </motion.button>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 bg-linear-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 pointer-events-none transition-all duration-500 rounded-2xl" />
    </motion.div>
  );
};

export default Tests;
