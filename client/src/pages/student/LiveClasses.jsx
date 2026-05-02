import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Video, Play, CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const LiveClasses = () => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, upcoming, live, completed
  const [selectedClass, setSelectedClass] = useState(null);
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    fetchLiveClasses();
    
    // Auto-refresh every 30 seconds to update live status
    const interval = setInterval(() => {
      fetchLiveClasses();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchLiveClasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/live`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setLiveClasses(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching live classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      scheduled: { icon: <Calendar size={16} />, text: 'Scheduled', color: 'bg-blue-500/20 text-blue-400' },
      live: { icon: <Video size={16} />, text: 'Live Now', color: 'bg-red-500/20 text-red-400' },
      completed: { icon: <CheckCircle size={16} />, text: 'Completed', color: 'bg-green-500/20 text-green-400' },
      cancelled: { icon: <XCircle size={16} />, text: 'Cancelled', color: 'bg-gray-500/20 text-gray-400' },
    };
    return badges[status] || badges.scheduled;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getClassStatus = (liveClass) => {
    const now = new Date();
    const scheduledTime = new Date(liveClass.scheduledStartTime);
    const endTime = liveClass.endTime ? new Date(liveClass.endTime) : new Date(scheduledTime.getTime() + liveClass.duration * 60000);

    // Check actual status first
    if (liveClass.status === 'cancelled') return 'cancelled';
    if (liveClass.status === 'completed') return 'completed';

    // Determine real-time status
    if (now >= scheduledTime && now <= endTime) {
      return 'live';
    } else if (now > endTime) {
      return 'completed';
    } else {
      return 'scheduled';
    }
  };

  const isUpcoming = (liveClass) => {
    const status = getClassStatus(liveClass);
    return status === 'scheduled';
  };

  const isLive = (liveClass) => {
    const status = getClassStatus(liveClass);
    return status === 'live';
  };

  const isCompleted = (liveClass) => {
    const status = getClassStatus(liveClass);
    return status === 'completed';
  };

  const handleJoinClass = (liveClass) => {
    setSelectedClass(liveClass);
    setShowPlayer(true);
  };

  const filteredClasses = liveClasses.filter((cls) => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return isUpcoming(cls);
    if (filter === 'live') return isLive(cls);
    if (filter === 'completed') return getClassStatus(cls) === 'completed';
    return true;
  });

  const stats = {
    total: liveClasses.length,
    upcoming: liveClasses.filter((c) => isUpcoming(c)).length,
    live: liveClasses.filter((c) => isLive(c)).length,
    completed: liveClasses.filter((c) => getClassStatus(c) === 'completed').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white mb-2">Live Classes</h1>
        <p className="text-gray-400">Join live sessions and watch recordings</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#1a1f2e] p-4 rounded-xl border border-gray-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-gray-400">Total Classes</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#1a1f2e] p-4 rounded-xl border border-gray-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.upcoming}</p>
              <p className="text-xs text-gray-400">Upcoming</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[#1a1f2e] p-4 rounded-xl border border-gray-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center animate-pulse">
              <Video className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.live}</p>
              <p className="text-xs text-gray-400">Live Now</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[#1a1f2e] p-4 rounded-xl border border-gray-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
              <p className="text-xs text-gray-400">Completed</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'All Classes' },
          { id: 'live', label: 'Live Now' },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#0F62FE] text-white'
                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Live Classes Grid */}
      {filteredClasses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-[#1a1f2e] border border-gray-800 rounded-xl p-12 text-center"
        >
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-white mb-2">No classes found</h3>
          <p className="text-gray-400">
            {filter === 'all'
              ? 'There are no live classes scheduled at the moment.'
              : `No ${filter} classes available.`}
          </p>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map((liveClass, index) => {
            const currentStatus = getClassStatus(liveClass);
            const badge = getStatusBadge(currentStatus);
            const isLiveNow = isLive(liveClass);

            return (
              <motion.div
                key={liveClass._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-[#1a1f2e] border rounded-xl overflow-hidden hover:border-[#0F62FE] transition-all ${
                  isLiveNow ? 'border-red-500 ring-2 ring-red-500/20' : 'border-gray-800'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-gray-900">
                  <img
                    src={
                      liveClass.thumbnail ||
                      `https://img.youtube.com/vi/${liveClass.youtubeVideoId}/maxresdefault.jpg`
                    }
                    alt={liveClass.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://img.youtube.com/vi/${liveClass.youtubeVideoId}/hqdefault.jpg`;
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
                      {badge.icon}
                      {badge.text}
                    </span>
                  </div>
                  {isLiveNow && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center">
                      <div className="animate-pulse">
                        <Video className="w-16 h-16 text-white" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                    {liveClass.title}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                    {liveClass.description}
                  </p>

                  {/* Meta Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar size={14} />
                      <span>{formatDate(liveClass.scheduledStartTime)}</span>
                      <span className="mx-1">•</span>
                      <Clock size={14} />
                      <span>{formatTime(liveClass.scheduledStartTime)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Users size={14} />
                      <span>{liveClass.attendees || 0} attendees</span>
                      {liveClass.duration && (
                        <>
                          <span className="mx-1">•</span>
                          <Clock size={14} />
                          <span>{liveClass.duration} min</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="text-[#0F62FE]">👨‍🏫</span>
                      <span>{liveClass.instructor}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleJoinClass(liveClass)}
                    disabled={liveClass.status === 'cancelled'}
                    className={`w-full py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                      isLiveNow
                        ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                        : liveClass.status === 'completed'
                        ? 'bg-green-500/20 hover:bg-green-500/30 text-green-400'
                        : liveClass.status === 'cancelled'
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        : 'bg-[#0F62FE] hover:bg-[#0F62FE]/80 text-white'
                    }`}
                  >
                    <Play size={18} />
                    {isLiveNow
                      ? 'Join Live Class'
                      : liveClass.status === 'completed'
                      ? 'Watch Recording'
                      : liveClass.status === 'cancelled'
                      ? 'Cancelled'
                      : 'View Details'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Video Player Modal */}
      {showPlayer && selectedClass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
          onClick={() => setShowPlayer(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl bg-[#1a1f2e] rounded-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <button
                onClick={() => setShowPlayer(false)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
              <div className="flex-1 mx-4">
                <h3 className="text-lg font-bold text-white">{selectedClass.title}</h3>
                <p className="text-sm text-gray-400">{selectedClass.instructor}</p>
              </div>
              <button
                onClick={() => setShowPlayer(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>

            {/* YouTube Player */}
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${selectedClass.youtubeVideoId}?autoplay=1`}
                title={selectedClass.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>

            {/* Info */}
            <div className="p-4 border-t border-gray-800">
              <p className="text-gray-300 mb-4">{selectedClass.description}</p>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  <span>{formatDate(selectedClass.scheduledStartTime)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  <span>{formatTime(selectedClass.scheduledStartTime)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users size={14} />
                  <span>{selectedClass.attendees || 0} attendees</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LiveClasses;
