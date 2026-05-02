import { useState, useEffect } from 'react';
import { 
  Radio, Search, Plus, Edit, Trash2, Eye, 
  Calendar, Users, Play, Youtube
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const LiveClassesManagement = () => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    title: '', description: '', courseId: '', youtubeUrl: '', scheduledAt: '', duration: 60, instructor: ''
  });

  useEffect(() => {
    fetchLiveClasses();
    fetchCourses();
    
    // Auto-refresh every 30 seconds for dynamic status updates
    const interval = setInterval(() => {
      fetchLiveClasses();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses`);
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchLiveClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/live/admin`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data.data || response.data;
      setLiveClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching live classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this live class?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/api/live/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchLiveClasses();
      } catch (error) {
        console.error('Error deleting live class:', error);
      }
    }
  };

  const handleScheduleLiveClass = async (e) => {
    e.preventDefault();
    setScheduling(true);
    try {
      const token = localStorage.getItem('token');
      
      // Prepare data with proper field names
      const liveClassData = {
        title: formData.title,
        description: formData.description,
        courseId: formData.courseId || undefined, // Don't send empty string
        youtubeUrl: formData.youtubeUrl,
        scheduledStartTime: formData.scheduledAt,
        duration: parseInt(formData.duration) || 60,
        instructor: formData.instructor || 'JN Edusphere Team'
      };
      
      await axios.post(`${API_URL}/api/live`, liveClassData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Live class scheduled successfully!');
      setShowScheduleModal(false);
      setFormData({ title: '', description: '', courseId: '', youtubeUrl: '', scheduledAt: '', duration: 60, instructor: '' });
      fetchLiveClasses();
    } catch (error) {
      console.error('Error scheduling live class:', error);
      alert('Failed to schedule live class: ' + (error.response?.data?.message || error.message));
    } finally {
      setScheduling(false);
    }
  };

  const filteredClasses = liveClasses.filter(cls => 
    cls.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dynamic status calculation based on time
  const getClassStatus = (liveClass) => {
    const now = new Date();
    const scheduledTime = new Date(liveClass.scheduledStartTime);
    const endTime = liveClass.endTime ? new Date(liveClass.endTime) : new Date(scheduledTime.getTime() + liveClass.duration * 60000);
    
    if (liveClass.status === 'cancelled') return 'cancelled';
    if (liveClass.status === 'completed') return 'completed';
    
    if (now >= scheduledTime && now <= endTime) {
      return 'live';
    } else if (now > endTime) {
      return 'completed';
    } else {
      return 'scheduled';
    }
  };

  const isLive = (liveClass) => getClassStatus(liveClass) === 'live';
  const isCompleted = (liveClass) => getClassStatus(liveClass) === 'completed';
  const isUpcoming = (liveClass) => getClassStatus(liveClass) === 'scheduled';

  const stats = {
    total: liveClasses.length,
    upcoming: liveClasses.filter(isUpcoming).length,
    completed: liveClasses.filter(isCompleted).length,
    live: liveClasses.filter(isLive).length
  };

  return (
    <div className="space-y-4 md:space-y-6 px-2 md:px-0">
      {/* Header */}
      <div className="flex flex-col gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1 md:mb-2">Live Classes Management</h1>
          <p className="text-sm md:text-base text-gray-400">Schedule and manage live streaming classes</p>
        </div>
        <button 
          onClick={() => setShowScheduleModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors w-full md:w-auto md:self-start"
        >
          <Plus className="w-4 h-4" />
          Schedule Live Class
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-xs md:text-sm mb-1 truncate">Total Classes</p>
              <h3 className="text-xl md:text-3xl font-bold text-white">{stats.total}</h3>
            </div>
            <div className="p-2 md:p-3 rounded-lg bg-blue-500/10 shrink-0">
              <Radio className="w-5 h-5 md:w-6 md:h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-xs md:text-sm mb-1 truncate">Live Now</p>
              <h3 className="text-xl md:text-3xl font-bold text-white">{stats.live}</h3>
            </div>
            <div className="p-2 md:p-3 rounded-lg bg-red-500/10 shrink-0">
              <Play className="w-5 h-5 md:w-6 md:h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-xs md:text-sm mb-1 truncate">Upcoming</p>
              <h3 className="text-xl md:text-3xl font-bold text-white">{stats.upcoming}</h3>
            </div>
            <div className="p-2 md:p-3 rounded-lg bg-yellow-500/10 shrink-0">
              <Calendar className="w-5 h-5 md:w-6 md:h-6 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-xs md:text-sm mb-1 truncate">Completed</p>
              <h3 className="text-xl md:text-3xl font-bold text-white">{stats.completed}</h3>
            </div>
            <div className="p-2 md:p-3 rounded-lg bg-green-500/10 shrink-0">
              <Youtube className="w-5 h-5 md:w-6 md:h-6 text-green-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search live classes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#0F62FE]/50"
          />
        </div>
      </div>

      {/* Classes List */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="text-center py-20">
            <Radio className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No live classes found</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Class</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Course</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Scheduled</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Platform</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredClasses.map((cls) => {
                  const currentStatus = getClassStatus(cls);
                  return (
                  <tr key={cls._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-500/10">
                          <Radio className="w-5 h-5 text-red-400" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{cls.title}</p>
                          <p className="text-gray-400 text-sm">{cls.description?.substring(0, 40)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300">{cls.courseName || 'General'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>{cls.scheduledAt ? new Date(cls.scheduledAt).toLocaleString() : 'Not scheduled'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {currentStatus === 'live' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          LIVE
                        </span>
                      ) : currentStatus === 'completed' ? (
                        <span className="px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-yellow-500/10 text-yellow-400 text-xs font-medium rounded-full">
                          Upcoming
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <Youtube className="w-4 h-4 text-red-500" />
                        <span>YouTube</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-green-500/10 text-green-400 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(cls._id)}
                          className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Schedule Live Class Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-lg">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Schedule Live Class</h2>
            </div>
            <form onSubmit={handleScheduleLiveClass} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Class Title *</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Course (Optional)</label>
                <select value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500" style={{colorScheme: 'dark'}}>
                  <option value="" className="bg-gray-800 text-white">Select Course (Optional)</option>
                  {courses.map(c => <option key={c._id} value={c._id} className="bg-gray-800 text-white">{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">YouTube URL *</label>
                <input type="url" required placeholder="https://youtube.com/watch?v=..." value={formData.youtubeUrl} onChange={(e) => setFormData({...formData, youtubeUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">Scheduled Date *</label>
                  <input type="datetime-local" required value={formData.scheduledAt} onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Duration (min) *</label>
                  <input type="number" required value={formData.duration} onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={scheduling} className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium disabled:opacity-50">
                  {scheduling ? 'Scheduling...' : 'Schedule Class'}
                </button>
                <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium">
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

export default LiveClassesManagement;
