import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Calendar, 
  Bell, 
  AlertCircle, 
  Info, 
  CheckCircle,
  Clock,
  Filter,
  X
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    filterAnnouncements();
  }, [searchQuery, priorityFilter, announcements]);

  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem('token');
      // Use student-specific endpoint that filters by enrollment and targetAudience
      const response = await axios.get(`${API_URL}/api/announcements/student`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnnouncements(response.data.data || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      // Set empty array on error - no mock data
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAnnouncements = () => {
    let filtered = [...announcements];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (announcement) =>
          announcement.title.toLowerCase().includes(query) ||
          announcement.message.toLowerCase().includes(query)
      );
    }

    // Filter by priority
    if (priorityFilter !== 'all') {
      filtered = filtered.filter((announcement) => announcement.priority === priorityFilter);
    }

    setFilteredAnnouncements(filtered);
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_URL}/api/announcements/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Update local state
      setAnnouncements(prev =>
        prev.map(announcement =>
          announcement._id === id ? { ...announcement, isRead: true } : announcement
        )
      );
    } catch (error) {
      console.error('Error marking announcement as read:', error);
      // Still update UI even if API fails
      setAnnouncements(prev =>
        prev.map(announcement =>
          announcement._id === id ? { ...announcement, isRead: true } : announcement
        )
      );
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent':
        return <AlertCircle className="w-5 h-5" />;
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'from-red-500/20 to-red-600/20 border-red-500/30';
      case 'success':
        return 'from-green-500/20 to-green-600/20 border-green-500/30';
      default:
        return 'from-blue-500/20 to-blue-600/20 border-blue-500/30';
    }
  };

  const getPriorityTextColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'text-red-400';
      case 'success':
        return 'text-green-400';
      default:
        return 'text-blue-400';
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diffInMs = now - past;
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMins < 60) {
      return `${diffInMins} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      return `${diffInDays} days ago`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/20 backdrop-blur-sm">
            <Bell className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Announcements</h1>
            <p className="text-gray-400 text-sm md:text-base">Stay updated with important notifications</p>
          </div>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 space-y-4"
      >
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>

        {/* Filter Button and Tags */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-xl text-gray-300 hover:bg-gray-800/50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filter</span>
          </button>

          {/* Priority Filter Tags */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 flex-wrap"
            >
              {['all', 'urgent', 'success', 'info'].map((priority) => (
                <button
                  key={priority}
                  onClick={() => setPriorityFilter(priority)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    priorityFilter === priority
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Bell className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No announcements found</h3>
            <p className="text-gray-500">Check back later for updates</p>
          </motion.div>
        ) : (
          filteredAnnouncements.map((announcement, index) => (
            <motion.div
              key={announcement._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => !announcement.isRead && markAsRead(announcement._id)}
              className={`relative p-5 rounded-xl border backdrop-blur-sm cursor-pointer transition-all hover:scale-[1.02] ${
                announcement.isRead
                  ? 'bg-gray-900/30 border-gray-800/50'
                  : `bg-gradient-to-r ${getPriorityColor(announcement.priority)} border`
              }`}
            >
              {/* Unread Indicator */}
              {!announcement.isRead && (
                <div className="absolute top-4 right-4 w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse" />
              )}

              {/* Header */}
              <div className="flex items-start gap-4 mb-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                    announcement.isRead ? 'bg-gray-800/50' : `bg-gradient-to-br ${getPriorityColor(announcement.priority)}`
                  }`}
                >
                  <span className={getPriorityTextColor(announcement.priority)}>
                    {getPriorityIcon(announcement.priority)}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <h3
                      className={`text-lg font-semibold ${
                        announcement.isRead ? 'text-gray-300' : 'text-white'
                      }`}
                    >
                      {announcement.title}
                    </h3>
                    
                    {/* Priority Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                        announcement.priority === 'urgent'
                          ? 'bg-red-500/20 text-red-400'
                          : announcement.priority === 'success'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {announcement.priority.toUpperCase()}
                    </span>
                  </div>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      announcement.isRead ? 'text-gray-500' : 'text-gray-300'
                    }`}
                  >
                    {announcement.message}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimeAgo(announcement.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Announcements;
