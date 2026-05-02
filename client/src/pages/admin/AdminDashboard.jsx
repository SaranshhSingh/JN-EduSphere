import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, FileText, DollarSign, Activity, Award, Plus, RefreshCw, Video, Calendar, Bell, FolderOpen, FolderTree, ClipboardList, Settings } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalTests: 0,
    totalRevenue: 0,
    activeUsers: 0,
    recentEnrollments: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const token = localStorage.getItem('token');

      const coursesRes = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const courses = coursesRes.data || [];
      
      const testsRes = await axios.get(`${API_URL}/api/tests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const tests = testsRes.data?.data || [];

      const studentsRes = await axios.get(`${API_URL}/api/auth/debug/all-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const allUsers = studentsRes.data?.allUsers || [];
      const students = allUsers.filter(u => u.role !== 'admin');

      let totalRevenue = 0;
      try {
        const paymentsRes = await axios.get(`${API_URL}/api/payments/admin/all`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const payments = paymentsRes.data?.data || paymentsRes.data || [];
        totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      } catch (paymentError) {
        console.warn('Could not fetch payments:', paymentError.message);
        totalRevenue = 0;
      }

      const statsData = {
        totalStudents: students.length,
        totalCourses: courses.length,
        totalTests: tests.length,
        totalRevenue: totalRevenue,
        activeUsers: students.filter(s => s.isVerified).length,
        recentEnrollments: students.filter(s => {
          const createdDate = new Date(s.createdAt);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return createdDate >= weekAgo;
        }).length
      };
      setStats(statsData);

      const recentStudents = students
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 2);
      const activity = [];
      recentStudents.forEach(student => {
        activity.push({
          user: student.name,
          action: 'registered to the platform',
          time: new Date(student.createdAt).toLocaleString()
        });
      });
      setRecentActivities(activity.slice(0, 5));

    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchAdminData(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage and monitor your platform</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => navigate('/admin/tests/create')}
            className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Content
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          onClick={() => navigate('/admin/students')}
          className="bg-white/5 border border-white/10 hover:border-blue-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Total Students</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalStudents}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/courses')}
          className="bg-white/5 border border-white/10 hover:border-purple-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Total Courses</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalCourses}</h3>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors">
              <BookOpen className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/tests')}
          className="bg-white/5 border border-white/10 hover:border-green-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Total Tests</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalTests}</h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
              <FileText className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/payments')}
          className="bg-white/5 border border-white/10 hover:border-yellow-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Total Revenue</p>
              <h3 className="text-3xl font-bold text-white">₹{stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500/10 group-hover:bg-yellow-500/20 transition-colors">
              <DollarSign className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/students')}
          className="bg-white/5 border border-white/10 hover:border-cyan-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Active Users</p>
              <h3 className="text-3xl font-bold text-white">{stats.activeUsers}</h3>
            </div>
            <div className="p-3 rounded-lg bg-cyan-500/10 group-hover:bg-cyan-500/20 transition-colors">
              <Activity className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/students')}
          className="bg-white/5 border border-white/10 hover:border-pink-500/50 rounded-xl p-6 text-left transition-all hover:bg-white/10 group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1 group-hover:text-gray-300">Recent Enrollments</p>
              <h3 className="text-3xl font-bold text-white">{stats.recentEnrollments}</h3>
            </div>
            <div className="p-3 rounded-lg bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
              <Award className="w-6 h-6 text-pink-400" />
            </div>
          </div>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => navigate('/admin/courses')}
            className="flex items-center gap-3 p-4 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 hover:border-purple-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-purple-500/20">
              <BookOpen className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Add Course</p>
              <p className="text-gray-400 text-xs">Create new course</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/tests/create')}
            className="flex items-center gap-3 p-4 bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 hover:border-green-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-green-500/20">
              <FileText className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Create Test</p>
              <p className="text-gray-400 text-xs">Add new test series</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/videos')}
            className="flex items-center gap-3 p-4 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-blue-500/20">
              <Video className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Upload Video</p>
              <p className="text-gray-400 text-xs">Add video content</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/live')}
            className="flex items-center gap-3 p-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-red-500/20">
              <Calendar className="w-5 h-5 text-red-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Schedule Live</p>
              <p className="text-gray-400 text-xs">Create live class</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/announcements')}
            className="flex items-center gap-3 p-4 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 hover:border-yellow-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-yellow-500/20">
              <Bell className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Announcement</p>
              <p className="text-gray-400 text-xs">Send notification</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/categories')}
            className="flex items-center gap-3 p-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-emerald-500/20">
              <FolderOpen className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Manage Categories</p>
              <p className="text-gray-400 text-xs">Organize note categories</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/results')}
            className="flex items-center gap-3 p-4 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-cyan-500/20">
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">View Results</p>
              <p className="text-gray-400 text-xs">Check test results</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/students')}
            className="flex items-center gap-3 p-4 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 hover:border-indigo-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-indigo-500/20">
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Manage Students</p>
              <p className="text-gray-400 text-xs">View all students</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/settings')}
            className="flex items-center gap-3 p-4 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 hover:border-pink-500/40 rounded-lg transition-all group"
          >
            <div className="p-2 rounded-lg bg-pink-500/20">
              <Plus className="w-5 h-5 text-pink-400" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Settings</p>
              <p className="text-gray-400 text-xs">Configure platform</p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Content Modules - 3 Clear Sections */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">📚 Content Management</h2>
          <span className="text-gray-400 text-sm">Click any module to manage content</span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notes Module */}
          <button
            onClick={() => navigate('/admin/notes')}
            className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border border-blue-500/30 hover:border-blue-500/60 rounded-2xl p-8 text-left transition-all hover:scale-[1.02] group"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 rounded-2xl bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors mb-4">
                <FileText className="w-12 h-12 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">📘 Notes</h3>
              <p className="text-gray-400 text-sm mb-4">
                Upload and manage PDF documents, study materials, and course notes
              </p>
              <div className="flex items-center gap-2 text-blue-400 text-sm font-medium">
                <span>Manage Notes</span>
                <span>→</span>
              </div>
            </div>
          </button>

          {/* Videos/Classes Module */}
          <button
            onClick={() => navigate('/admin/videos')}
            className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500/30 hover:border-purple-500/60 rounded-2xl p-8 text-left transition-all hover:scale-[1.02] group"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 rounded-2xl bg-purple-500/20 group-hover:bg-purple-500/30 transition-colors mb-4">
                <Video className="w-12 h-12 text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">🎥 Classes / Videos</h3>
              <p className="text-gray-400 text-sm mb-4">
                Upload videos, add YouTube links, and manage video content
              </p>
              <div className="flex items-center gap-2 text-purple-400 text-sm font-medium">
                <span>Manage Videos</span>
                <span>→</span>
              </div>
            </div>
          </button>

          {/* Tests Module */}
          <button
            onClick={() => navigate('/admin/tests')}
            className="bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-500/30 hover:border-green-500/60 rounded-2xl p-8 text-left transition-all hover:scale-[1.02] group"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 rounded-2xl bg-green-500/20 group-hover:bg-green-500/30 transition-colors mb-4">
                <Award className="w-12 h-12 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">🧪 Tests</h3>
              <p className="text-gray-400 text-sm mb-4">
                Create test series, quizzes, and manage exam questions
              </p>
              <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                <span>Manage Tests</span>
                <span>→</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Folder Management Guide */}
      <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-500/30 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-shrink-0">
            <div className="p-4 rounded-2xl bg-yellow-500/20">
              <FolderTree className="w-12 h-12 text-yellow-400" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2">📁 Organize Content with Folders</h3>
            <p className="text-gray-300 mb-4">
              Create unlimited nested folders inside each course to organize your Notes, Videos, and Tests. 
              You can also import/duplicate folders between courses!
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                ✓ Unlimited nesting
              </span>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                ✓ Import between courses
              </span>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                ✓ Organize by topic
              </span>
            </div>
          </div>
          <div className="flex-shrink-0">
            <button
              onClick={() => navigate('/admin/courses')}
              className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded-xl transition-colors flex items-center gap-2"
            >
              <BookOpen className="w-5 h-5" />
              Go to Courses → Folders
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
                <div className="text-gray-400 text-sm flex-1">
                  <span className="text-white font-medium">{activity.user}</span> {activity.action}
                </div>
                <span className="text-gray-500 text-xs">{activity.time}</span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
