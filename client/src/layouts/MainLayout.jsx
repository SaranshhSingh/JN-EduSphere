import { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, Bell, Search, Bug, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/common/Sidebar';
import BottomNavigation from '../components/common/BottomNavigation';

const MainLayout = ({ isAdmin = false }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showBugReport, setShowBugReport] = useState(false);
  const [bugReport, setBugReport] = useState({ title: '', description: '' });
  const location = useLocation();

  // Load user data
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        setUserData(JSON.parse(user));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Handle scroll for header shadow
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Get page title and subtitle based on current route
  const getPageInfo = () => {
    const path = location.pathname;
    const pages = {
      '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your learning journey', icon: '📊' },
      '/my-learning': { title: 'My Learning', subtitle: 'Continue where you left off', icon: '🎓' },
      '/courses': { title: 'Courses', subtitle: 'Browse available courses', icon: '📚' },
      '/tests': { title: 'Test Series', subtitle: 'Practice and assess your skills', icon: '✅' },
      '/live': { title: 'Live Classes', subtitle: 'Join ongoing and upcoming sessions', icon: '🔴' },
      '/notes': { title: 'Notes', subtitle: 'Study materials and PDFs', icon: '📝' },
      '/videos': { title: 'Videos', subtitle: 'Recorded lectures and tutorials', icon: '🎥' },
      '/results': { title: 'Analytics', subtitle: 'Track your performance', icon: '📈' },
      '/payments': { title: 'Payments', subtitle: 'Manage your transactions', icon: '💳' },
      '/announcements': { title: 'Announcements', subtitle: 'Latest updates and news', icon: '📢' },
      '/profile': { title: 'Profile', subtitle: 'Manage your account', icon: '👤' },
      '/settings': { title: 'Settings', subtitle: 'Customize your preferences', icon: '⚙️' },
      '/admin': { title: 'Admin Panel', subtitle: 'Manage platform content', icon: '🛡️' },
      '/admin/tests': { title: 'Manage Tests', subtitle: 'Create and edit test series', icon: '📋' },
    };
    return pages[path] || { title: 'JN Edusphere', subtitle: 'Learning Platform', icon: '🎓' };
  };

  const pageInfo = getPageInfo();

  // Memoized callback for sidebar expansion change
  const handleSidebarExpandChange = useCallback((expanded) => {
    setIsSidebarExpanded(expanded);
  }, []);

  // Memoized callback for mobile menu state
  const handleMobileMenuChange = useCallback((isOpen) => {
    setIsMobileMenuOpen(isOpen);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#0B1220] overflow-x-hidden w-screen box-border">
      {/* Sidebar - Hidden on mobile, shown on desktop */}
      <div className="hidden md:block">
        <Sidebar 
          isAdmin={isAdmin} 
          isMobileOpen={isMobileMenuOpen} 
          setIsMobileOpen={handleMobileMenuChange}
          onExpandChange={handleSidebarExpandChange}
        />
      </div>

      {/* Bottom Navigation - Shown on mobile only */}
      <BottomNavigation />

      {/* Main Content Area - Dynamic margin based on sidebar state */}
      <div 
        className="flex-1 flex flex-col w-full max-w-full transition-all duration-300 ease-in-out overflow-x-hidden box-border pb-16 md:pb-0"
        style={{ marginLeft: window.innerWidth >= 768 ? (isSidebarExpanded ? '280px' : '80px') : '0' }}
      >
        {/* Mobile Header - Simplified since bottom nav handles navigation */}
        <motion.header 
          initial={false}
          animate={{ 
            backgroundColor: scrolled ? 'rgba(17, 24, 39, 0.95)' : 'rgba(17, 24, 39, 0.8)',
            boxShadow: scrolled ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' : '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}
          className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 backdrop-blur-xl border-b border-gray-800/50 md:hidden"
        >
          {/* Left: Logo/Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F62FE] to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">JN</span>
            </div>
            <span className="text-white font-semibold text-sm">EduSphere</span>
          </div>

          {/* Center: Page Title with Icon */}
          <div className="flex items-center gap-2">
            <span className="text-lg">{pageInfo.icon}</span>
            <h1 className="text-sm font-bold text-white">
              {pageInfo.title}
            </h1>
          </div>

          {/* Right: Notification Bell */}
          <motion.button
            onClick={() => setShowNotifications(true)}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 text-gray-300 bg-gray-800/50 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700/50"
          >
            <Bell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </motion.button>
        </motion.header>

        {/* Desktop Header - Only on Desktop */}
        <AnimatePresence>
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden md:block sticky top-0 z-10 bg-[#1F2937]/80 backdrop-blur-xl border-b border-gray-800/50"
          >
            <div className="px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                {/* Left: Page Title & Subtitle */}
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{pageInfo.icon}</span>
                  <div>
                    <h1 className="text-2xl font-bold text-white">
                      {pageInfo.title}
                    </h1>
                    <p className="text-sm text-gray-400 mt-0.5">{pageInfo.subtitle}</p>
                  </div>
                </div>

                {/* Right: Search & Notifications */}
                <div className="flex items-center gap-3">
                  {/* Quick Search */}
                  <div className="relative hidden lg:block">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Quick search..."
                      className="w-64 pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0F62FE]/50 focus:border-[#0F62FE]/50 transition-all"
                    />
                  </div>

                  {/* Bug Report Button */}
                  <motion.button
                    onClick={() => setShowBugReport(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative p-2.5 text-gray-300 bg-gray-800/50 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700/50"
                    title="Report a Bug"
                  >
                    <Bug size={20} />
                  </motion.button>

                  {/* Notifications */}
                  <motion.button
                    onClick={() => setShowNotifications(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative p-2.5 text-gray-300 bg-gray-800/50 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700/50"
                  >
                    <Bell size={20} />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  </motion.button>

                  {/* User Info */}
                  <div className="flex items-center gap-3 px-3 py-2 bg-gray-800/30 rounded-xl border border-gray-700/50">
                    <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#0F62FE] to-purple-600 flex items-center justify-center ring-2 ring-[#0F62FE]/20 text-white font-semibold text-sm">
                      {userData?.name?.[0]?.toUpperCase() || 'S'}
                    </div>
                    <div className="hidden xl:block">
                      <p className="text-sm font-medium text-white">{userData?.name || 'Student'}</p>
                      <p className="text-xs text-gray-400">{userData?.role === 'admin' ? 'Administrator' : 'Learner'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.header>
        </AnimatePresence>

        {/* Content Area with Better Padding */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-br from-[#0B1220] via-[#1F2937] to-[#0B1220] relative w-full max-w-full box-border">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F62FE]/5 via-transparent to-purple-500/5 pointer-events-none w-full max-w-full" />
          
          <div className="relative w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8 box-border">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Notifications Modal */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 flex items-start justify-end p-4 bg-black/50" onClick={() => setShowNotifications(false)}>
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1a1f2e] rounded-xl border border-gray-800 shadow-2xl mt-16 mr-4"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="text-lg font-bold text-white">Notifications</h3>
              <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                    <div className="flex-1">
                      <p className="text-sm text-white font-medium">Welcome to JN Edusphere!</p>
                      <p className="text-xs text-gray-400 mt-1">Start your learning journey today</p>
                      <p className="text-xs text-gray-500 mt-1">Just now</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                    <div className="flex-1">
                      <p className="text-sm text-white font-medium">New Course Available</p>
                      <p className="text-xs text-gray-400 mt-1">Check out the latest course additions</p>
                      <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                    </div>
                  </div>
                </div>
                <div className="text-center py-4 text-gray-500 text-sm">
                  No more notifications
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Bug Report Modal */}
      {showBugReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowBugReport(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#1a1f2e] rounded-xl border border-gray-800 shadow-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="text-lg font-bold text-white">Report a Bug</h3>
              <button onClick={() => setShowBugReport(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bug Title *</label>
                  <input
                    type="text"
                    value={bugReport.title}
                    onChange={(e) => setBugReport({ ...bugReport, title: e.target.value })}
                    className="w-full px-4 py-2 bg-[#0B1220] text-white rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                    placeholder="Brief description of the issue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description *</label>
                  <textarea
                    value={bugReport.description}
                    onChange={(e) => setBugReport({ ...bugReport, description: e.target.value })}
                    rows={5}
                    className="w-full px-4 py-2 bg-[#0B1220] text-white rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
                    placeholder="Detailed description of the bug..."
                  />
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                  <p className="text-xs text-blue-400">
                    💡 Your bug report will be sent to the admin team for review. Please include steps to reproduce the issue.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowBugReport(false);
                    setBugReport({ title: '', description: '' });
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-[#0B1220] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!bugReport.title || !bugReport.description) {
                      alert('Please fill in all fields');
                      return;
                    }
                    alert('Bug report submitted successfully! Our team will review it soon.');
                    setShowBugReport(false);
                    setBugReport({ title: '', description: '' });
                  }}
                  className="px-4 py-2 bg-[#0F62FE] text-white rounded-lg hover:bg-[#0F62FE]/80 transition-colors"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;
