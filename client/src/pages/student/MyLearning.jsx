import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Play,
  Clock,
  TrendingUp,
  Award,
  ChevronRight,
  Search,
  Filter,
  X,
  BarChart3
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const MyLearning = () => {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCourses, setFilteredCourses] = useState([]);

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  useEffect(() => {
    filterCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enrolledCourses, searchQuery]);

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/courses/enrolled`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const coursesData = response.data.data || response.data || [];
      setEnrolledCourses(coursesData);
      setFilteredCourses(coursesData);
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      setEnrolledCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    if (!enrolledCourses || enrolledCourses.length === 0) {
      setFilteredCourses([]);
      return;
    }

    let filtered = [...enrolledCourses];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q)
      );
    }

    setFilteredCourses(filtered);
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
          My Learning 📚
        </h1>
        <p className="text-gray-400 text-sm md:text-base">
          Continue your learning journey
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search your courses..."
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

      {/* Empty State */}
      {!loading && filteredCourses.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20"
        >
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">
            {searchQuery ? 'No courses found' : 'No enrolled courses yet'}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'Explore our course catalog and start learning today!'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => navigate('/courses')}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
            >
              Browse Courses
            </button>
          )}
        </motion.div>
      )}

      {/* Courses Grid */}
      {!loading && filteredCourses.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredCourses.map((course, index) => (
            <CourseCard key={course._id} course={course} index={index} />
          ))}
        </motion.div>
      )}
    </div>
  );
};

// Course Card Component
const CourseCard = ({ course, index }) => {
  const navigate = useNavigate();

  // Use real data from API (no fake/random values)
  const progress = course.progress || 0;
  const completedLessons = course.completedLessons || 0;
  const totalLessons = course.totalLessons || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => navigate(`/course/${course._id}`)}
      className="group bg-gray-900/80 border border-gray-700/50 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all cursor-pointer"
    >
      {/* Course Thumbnail */}
      <div className="relative aspect-video bg-linear-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center">
        <BookOpen className="w-16 h-16 text-blue-400/50" />
        
        {/* Progress Badge - only show if there's content and progress */}
        {totalLessons > 0 && progress > 0 && (
          <div className="absolute top-3 right-3 px-3 py-1 bg-black/60 backdrop-blur-sm text-white text-xs rounded-full font-medium">
            {progress}% Complete
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Category */}
        {course.category && (
          <span className="inline-block px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-md">
            {typeof course.category === 'object' ? course.category.name : course.category}
          </span>
        )}

        {/* Title */}
        <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        {course.description && (
          <p className="text-sm text-gray-400 line-clamp-2">{course.description}</p>
        )}

        {/* Progress Bar - only show if there's content */}
        {totalLessons > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{completedLessons} / {totalLessons} lessons</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
                className="h-full bg-linear-to-r from-blue-500 to-purple-500 rounded-full"
              />
            </div>
          </div>
        ) : (
          <div className="text-xs text-gray-500 py-2">
            No content available yet
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-800">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/course/${course._id}`);
            }}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium"
          >
            <Play className="w-4 h-4" />
            {progress > 0 ? 'Continue Learning' : 'Start Learning'}
          </button>
          <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-blue-400 transition-colors" />
        </div>
      </div>
    </motion.div>
  );
};

export default MyLearning;
