import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const AnnouncementsManagement = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    targetAudience: 'all',
    courseId: '',
    priority: 'normal',
    expiresAt: ''
  });

  useEffect(() => {
    fetchAnnouncements();
    fetchCourses();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/announcements`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnnouncements(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/announcements`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData({
        title: '',
        message: '',
        targetAudience: 'all',
        courseId: '',
        priority: 'normal',
        expiresAt: ''
      });
      setShowForm(false);
      fetchAnnouncements();
      alert('Announcement created successfully!');
    } catch (error) {
      console.error('Error creating announcement:', error);
      alert('Failed to create announcement');
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/announcements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnnouncements(announcements.filter(a => a._id !== id));
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Failed to delete announcement');
    }
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'high':
        return { label: 'High Priority', color: 'bg-red-500' };
      case 'medium':
        return { label: 'Medium', color: 'bg-yellow-500' };
      default:
        return { label: 'Normal', color: 'bg-blue-500' };
    }
  };

  const stats = {
    total: announcements.length,
    active: announcements.filter(a => !a.expiresAt || new Date(a.expiresAt) > new Date()).length,
    expired: announcements.filter(a => a.expiresAt && new Date(a.expiresAt) <= new Date()).length,
    highPriority: announcements.filter(a => a.priority === 'high').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    // Added p-4 to ensure content doesn't touch edges on mobile
    <div className="p-4 space-y-4 md:space-y-6 md:p-0">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">Announcements</h1>
          <p className="mt-1 text-sm text-gray-400 md:text-base">Create and manage announcements</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#0F62FE] text-white px-4 md:px-6 py-3 md:py-2 rounded-lg hover:bg-[#0F62FE]/80 transition-colors text-sm md:text-base w-full md:w-auto font-medium"
        >
          {showForm ? 'Cancel' : 'New Announcement'}
        </button>
      </div>

      {/* Stats Cards - Changed to grid-cols-2 for mobile to save vertical space */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <p className="text-xs text-gray-400 md:text-sm">Total</p>
              <p className="mt-1 text-2xl font-bold text-white md:text-3xl">{stats.total}</p>
            </div>
            <div className="bg-[#0F62FE]/20 p-2 md:p-3 rounded-lg w-fit">
              <svg className="w-6 h-6 md:w-8 md:h-8 text-[#0F62FE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <p className="text-xs text-gray-400 md:text-sm">Active</p>
              <p className="mt-1 text-2xl font-bold text-green-500 md:text-3xl">{stats.active}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-500/20 md:p-3 w-fit">
              <svg className="w-6 h-6 text-green-500 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <p className="text-xs text-gray-400 md:text-sm">Expired</p>
              <p className="mt-1 text-2xl font-bold text-gray-500 md:text-3xl">{stats.expired}</p>
            </div>
            <div className="p-2 rounded-lg bg-gray-500/20 md:p-3 w-fit">
              <svg className="w-6 h-6 text-gray-500 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <p className="text-xs text-gray-400 md:text-sm">High Priority</p>
              <p className="mt-1 text-2xl font-bold text-red-500 md:text-3xl">{stats.highPriority}</p>
            </div>
            <div className="p-2 rounded-lg bg-red-500/20 md:p-3 w-fit">
              <svg className="w-6 h-6 text-red-500 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-white">Create New Announcement</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-2 text-gray-300">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-gray-300">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                rows="4"
                required
              ></textarea>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-gray-300">Target Audience</label>
                <select
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                  className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                  style={{colorScheme: 'dark'}}
                >
                  <option value="all" className="bg-gray-800 text-white">All Students</option>
                  <option value="course" className="bg-gray-800 text-white">Specific Course</option>
                </select>
              </div>

              {formData.targetAudience === 'course' && (
                <div>
                  <label className="block mb-2 text-gray-300">Select Course</label>
                  <select
                    value={formData.courseId}
                    onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                    className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                    style={{colorScheme: 'dark'}}
                    required
                  >
                    <option value="" className="bg-gray-800 text-white">Choose a course</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id} className="bg-gray-800 text-white">{course.title}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-gray-300">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                  style={{colorScheme: 'dark'}}
                >
                  <option value="normal" className="bg-gray-800 text-white">Normal</option>
                  <option value="medium" className="bg-gray-800 text-white">Medium</option>
                  <option value="high" className="bg-gray-800 text-white">High</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-gray-300">Expires At (Optional)</label>
                <input
                  type="datetime-local"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({...formData, expiresAt: e.target.value})}
                  className="w-full bg-[#0B1220] text-white px-4 py-3 md:py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 md:flex-row md:space-x-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-full md:w-auto px-6 py-3 md:py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-[#0B1220] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full md:w-auto bg-[#0F62FE] text-white px-6 py-3 md:py-2 rounded-lg hover:bg-[#0F62FE]/80 transition-colors"
              >
                Create Announcement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-[#1a1f2e] p-8 md:p-12 rounded-lg border border-gray-800 text-center">
            <p className="text-gray-400">No announcements yet</p>
          </div>
        ) : (
          announcements.map((announcement) => {
            const priority = getPriorityBadge(announcement.priority);
            const isExpired = announcement.expiresAt && new Date(announcement.expiresAt) <= new Date();
            
            return (
              <div key={announcement._id} className={`bg-[#1a1f2e] p-4 md:p-6 rounded-lg border ${isExpired ? 'border-gray-800 opacity-60' : 'border-gray-800'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 pr-2"> {/* Added min-w-0 to prevent flex blowout */}
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-white break-words md:text-xl">{announcement.title}</h3>
                      <span className={`${priority.color} text-white px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium whitespace-nowrap`}>
                        {priority.label}
                      </span>
                      {isExpired && (
                        <span className="bg-gray-500 text-white px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium whitespace-nowrap">
                          Expired
                        </span>
                      )}
                    </div>
                    <p className="mb-3 text-sm text-gray-300 break-words md:text-base">{announcement.message}</p>
                    
                    {/* Responsive Metadata Footer: Uses flex-wrap to handle small screens */}
                    <div className="flex flex-wrap items-center text-xs text-gray-400 gap-x-4 gap-y-2 md:text-sm">
                      <span className="flex items-center">
                        <svg className="flex-shrink-0 w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="truncate max-w-[150px]">
                          {announcement.targetAudience === 'all' ? 'All Students' : announcement.course?.title || 'Specific Course'}
                        </span>
                      </span>
                      <span className="flex items-center">
                        <svg className="flex-shrink-0 w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </span>
                      {announcement.expiresAt && (
                        <span className="flex items-center">
                          <svg className="flex-shrink-0 w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Exp: {new Date(announcement.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteAnnouncement(announcement._id)}
                    className="p-2 ml-2 text-red-500 transition-colors hover:text-red-400"
                    title="Delete"
                  >
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AnnouncementsManagement;