import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  TrendingUp,
  Clock,
  Play,
  ChevronRight,
  Award,
  Target,
  Zap,
  Calendar
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeCourses: 0,
    testsCompleted: 0,
    avgScore: 0,
    nextLiveClass: null
  });
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentTests, setRecentTests] = useState([]);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Get user data
      const user = localStorage.getItem('user');
      if (user) {
        setUserData(JSON.parse(user));
      }

      // Fetch enrolled courses with real progress data
      let enrolledCourses = [];
      try {
        const enrolledRes = await axios.get(`${API_URL}/api/courses/enrolled`, { headers });
        enrolledCourses = enrolledRes.data?.data || [];
      } catch (err) {
        console.log('Could not fetch enrolled courses');
      }
      
      // Sort by last accessed and take recent ones
      const sortedCourses = enrolledCourses.sort((a, b) => {
        const dateA = a.lastAccessedAt ? new Date(a.lastAccessedAt) : new Date(0);
        const dateB = b.lastAccessedAt ? new Date(b.lastAccessedAt) : new Date(0);
        return dateB - dateA;
      });
      setRecentCourses(sortedCourses.slice(0, 3));
      setStats(prev => ({ ...prev, activeCourses: enrolledCourses.length }));

      // Fetch user's test results to get real completion count and average
      let testsCompleted = 0;
      let avgScore = 0;
      try {
        const resultsRes = await axios.get(`${API_URL}/api/results/my-results`, { headers });
        const results = resultsRes.data?.data || resultsRes.data || [];
        testsCompleted = results.length;
        if (results.length > 0) {
          const totalPercentage = results.reduce((sum, r) => sum + (r.percentage || 0), 0);
          avgScore = Math.round(totalPercentage / results.length);
        }
      } catch (err) {
        console.log('Could not fetch test results');
      }
      
      setStats(prev => ({ ...prev, testsCompleted, avgScore }));
      
      // Fetch upcoming tests for display
      try {
        const testsRes = await axios.get(`${API_URL}/api/tests`, { headers });
        const tests = testsRes.data?.data || [];
        setRecentTests(tests.slice(0, 2));
      } catch (err) {
        console.log('Could not fetch tests');
      }

      // Fetch next live class
      try {
        const liveRes = await axios.get(`${API_URL}/api/live/upcoming`, { headers });
        const upcoming = liveRes.data?.data || [];
        if (upcoming.length > 0) {
          const nextClass = upcoming[0];
          const startTime = new Date(nextClass.scheduledStartTime);
          const now = new Date();
          const diff = startTime - now;
          if (diff > 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            setStats(prev => ({ ...prev, nextLiveClass: `${hours}h ${minutes}m` }));
          } else {
            setStats(prev => ({ ...prev, nextLiveClass: null }));
          }
        } else {
          setStats(prev => ({ ...prev, nextLiveClass: null }));
        }
      } catch (err) {
        setStats(prev => ({ ...prev, nextLiveClass: null }));
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Animated counter hook
  const useCounter = (end, duration = 2000) => {
    const [count, setCount] = useState(0);
    
    useEffect(() => {
      if (end === 0) return;
      let startTime;
      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const percentage = Math.min(progress / duration, 1);
        setCount(Math.floor(end * percentage));
        if (percentage < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }, [end, duration]);
    
    return count;
  };

  const StatCard = ({ icon: Icon, label, value, suffix = '', color, bgColor, delay = 0, trend, onClick }) => {
    const animatedValue = useCounter(typeof value === 'number' ? value : 0);
    const displayValue = typeof value === 'number' ? animatedValue : value;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, type: 'spring', stiffness: 100 }}
        onClick={onClick}
        whileHover={{ scale: 1.02, y: -4 }}
        className={`${bgColor} border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm cursor-pointer group relative overflow-hidden`}
      >
        {/* Background decoration */}
        <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity`} />
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 ${color} bg-opacity-20 rounded-xl group-hover:scale-110 transition-transform`}>
              <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
            </div>
            {trend && (
              <span className="text-xs font-semibold text-green-400 flex items-center gap-1">
                <TrendingUp size={12} />
                {trend}
              </span>
            )}
          </div>
          
          <h3 className="text-gray-400 font-medium text-sm mb-2">{label}</h3>
          <div className="flex items-end gap-2">
            <p className={`text-3xl font-bold ${color.replace('bg-', 'text-')}`}>
              {displayValue}{suffix}
            </p>
          </div>
          
          <div className="mt-3 flex items-center text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
            <span>View details</span>
            <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </motion.div>
    );
  };

  const CourseCard = ({ course, index }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      onClick={() => navigate(`/course/${course._id}`)}
      className="flex items-center gap-4 p-4 bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 rounded-xl cursor-pointer transition-all group"
    >
      <div className="w-16 h-16 rounded-lg bg-linear-to-br from-[#0F62FE] to-purple-600 flex items-center justify-center shrink-0">
        <BookOpen className="w-8 h-8 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-white font-semibold truncate group-hover:text-[#0F62FE] transition-colors">
          {course.title}
        </h4>
        <p className="text-sm text-gray-400 truncate">{course.instructor || 'Instructor'}</p>
        {/* Real progress from API - only show if there's content */}
        {course.totalLessons > 0 ? (
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${course.progress || 0}%` }}
                transition={{ delay: index * 0.1 + 0.5, duration: 1 }}
                className="h-full bg-linear-to-r from-[#0F62FE] to-purple-500"
              />
            </div>
            <span className="text-xs text-gray-400 font-medium">{course.progress || 0}%</span>
          </div>
        ) : (
          <p className="text-xs text-gray-500 mt-2">No content yet</p>
        )}
      </div>
      <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-[#0F62FE] group-hover:translate-x-1 transition-all" />
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-[#0F62FE] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome back, {userData?.name?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-base text-gray-400">Here's what's happening with your learning today</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/courses')}
          className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-[#0F62FE] hover:bg-[#0F62FE]/90 text-white rounded-xl font-medium transition-colors"
        >
          <Play size={18} />
          Browse Courses
        </motion.button>
      </motion.div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          icon={BookOpen}
          label="Active Courses"
          value={stats.activeCourses}
          color="bg-[#0F62FE]"
          bgColor="bg-[#0F62FE]/5"
          delay={0.1}
          trend="+2 this week"
          onClick={() => navigate('/courses')}
        />
        <StatCard
          icon={CheckCircle2}
          label="Tests Completed"
          value={stats.testsCompleted}
          color="bg-purple-500"
          bgColor="bg-purple-500/5"
          delay={0.2}
          trend="+5 this month"
          onClick={() => navigate('/tests')}
        />
        <StatCard
          icon={Award}
          label="Average Score"
          value={stats.avgScore}
          suffix="%"
          color="bg-green-500"
          bgColor="bg-green-500/5"
          delay={0.3}
          trend="+12% improved"
          onClick={() => navigate('/results')}
        />
        <StatCard
          icon={Clock}
          label="Next Live Class"
          value={stats.nextLiveClass}
          color="bg-[#FFB020]"
          bgColor="bg-[#FFB020]/5"
          delay={0.4}
          onClick={() => navigate('/live')}
        />
      </div>

      {/* Continue Learning Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0F62FE]/20 rounded-lg">
              <Play className="w-5 h-5 text-[#0F62FE]" />
            </div>
            <div>
              <h2 className="text-white text-xl font-bold">Continue Learning</h2>
              <p className="text-sm text-gray-400">Pick up where you left off</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/my-learning')}
            className="text-[#0F62FE] hover:text-[#0F62FE]/80 text-sm font-medium flex items-center gap-1 transition-colors"
          >
            View All
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="space-y-3">
          {recentCourses.length > 0 ? (
            recentCourses.map((course, index) => (
              <CourseCard key={course._id} course={course} index={index} />
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/50 flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-400 mb-4">No courses enrolled yet</p>
              <button
                onClick={() => navigate('/courses')}
                className="px-6 py-2 bg-[#0F62FE] hover:bg-[#0F62FE]/90 text-white rounded-lg font-medium transition-colors"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Actions & Recent Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Zap className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-white text-xl font-bold">Quick Actions</h2>
          </div>

          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02, x: 4 }}
              onClick={() => navigate('/tests')}
              className="w-full flex items-center justify-between p-4 bg-gray-800/50 hover:bg-gray-800/70 rounded-xl transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#0F62FE]/20 rounded-lg">
                  <Target className="w-5 h-5 text-[#0F62FE]" />
                </div>
                <span className="text-white font-medium">Take a Test</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-[#0F62FE] group-hover:translate-x-1 transition-all" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, x: 4 }}
              onClick={() => navigate('/live')}
              className="w-full flex items-center justify-between p-4 bg-gray-800/50 hover:bg-gray-800/70 rounded-xl transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <Calendar className="w-5 h-5 text-red-400" />
                </div>
                <span className="text-white font-medium">Join Live Class</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-red-400 group-hover:translate-x-1 transition-all" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, x: 4 }}
              onClick={() => navigate('/notes')}
              className="w-full flex items-center justify-between p-4 bg-gray-800/50 hover:bg-gray-800/70 rounded-xl transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <BookOpen className="w-5 h-5 text-green-400" />
                </div>
                <span className="text-white font-medium">Access Study Materials</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all" />
            </motion.button>
          </div>
        </motion.div>

        {/* Recent Tests Performance */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-white text-xl font-bold">Available Tests</h2>
          </div>

          <div className="space-y-3">
            {recentTests.length > 0 ? (
              recentTests.map((test, index) => (
                <motion.div
                  key={test._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => navigate(`/tests/${test._id}`)}
                  className="flex items-center justify-between p-4 bg-gray-800/50 hover:bg-gray-800/70 rounded-xl cursor-pointer transition-all group"
                >
                  <div>
                    <h4 className="text-white font-medium mb-1 group-hover:text-[#0F62FE] transition-colors">
                      {test.title}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {test.duration || 60} min
                      </span>
                      <span>•</span>
                      <span>{test.questions?.length || 0} questions</span>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-[#0F62FE] hover:bg-[#0F62FE]/90 text-white rounded-lg text-sm font-medium transition-colors">
                    Start
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No tests available</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
