import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  Menu,
  X,
  Video,
  FileText,
  Radio,
  Bell,
  DollarSign,
  Settings,
  BarChart3,
  Upload,
  LogOut,
  FolderOpen,
  Layers,
  PlusCircle
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * AdminBottomNavigation - Mobile bottom navigation bar for admin portal
 * Replaces sidebar on mobile screens
 */
const AdminBottomNavigation = memo(() => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Primary nav items (shown in bottom bar)
  const primaryNavItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Users, label: 'Students', path: '/admin/students' },
    { icon: BookOpen, label: 'Courses', path: '/admin/courses' },
    { icon: ClipboardList, label: 'Tests', path: '/admin/tests' },
    { icon: Menu, label: 'More', action: 'more' },
  ];

  // Secondary nav items (shown in "More" menu)
  const secondaryNavItems = [
    { icon: FolderOpen, label: 'Categories', path: '/admin/categories' },
    { icon: Layers, label: 'Subcategories', path: '/admin/subcategories' },
    { icon: Video, label: 'Videos', path: '/admin/videos' },
    { icon: FileText, label: 'Notes', path: '/admin/notes' },
    { icon: PlusCircle, label: 'Create Test', path: '/admin/tests/create' },
    { icon: BarChart3, label: 'Results', path: '/admin/results' },
    { icon: Radio, label: 'Live Classes', path: '/admin/live' },
    { icon: DollarSign, label: 'Payments', path: '/admin/payments' },
    { icon: Upload, label: 'Uploads', path: '/admin/uploads' },
    { icon: Bell, label: 'Announcements', path: '/admin/announcements' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  const handleNavClick = (item) => {
    if (item.action === 'more') {
      setShowMoreMenu(true);
    } else {
      navigate(item.path);
    }
  };

  const handleSecondaryNavClick = (path) => {
    setShowMoreMenu(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-[#1a1f2e]/95 backdrop-blur-xl border-t border-gray-700/50 safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const active = item.action ? showMoreMenu : isActive(item.path);
            
            return (
              <motion.button
                key={item.label}
                onClick={() => handleNavClick(item)}
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-xl transition-all duration-200 ${
                  active 
                    ? 'text-[#0F62FE]' 
                    : 'text-gray-400'
                }`}
              >
                <div className={`relative p-1.5 rounded-xl transition-all duration-200 ${
                  active ? 'bg-[#0F62FE]/20' : ''
                }`}>
                  <Icon className={`w-5 h-5 transition-all ${active ? 'scale-110' : ''}`} />
                  {active && (
                    <motion.div
                      layoutId="adminBottomNavIndicator"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0F62FE] rounded-full"
                    />
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-medium transition-all ${
                  active ? 'text-[#0F62FE]' : 'text-gray-500'
                }`}>
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* More Menu Modal */}
      <AnimatePresence>
        {showMoreMenu && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMoreMenu(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-[#1a1f2e] rounded-t-3xl border-t border-gray-700/50 max-h-[75vh] overflow-hidden"
            >
              {/* Handle bar */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1.5 bg-gray-600 rounded-full" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-6 py-3 border-b border-gray-700/50">
                <div className="flex items-center gap-2">
                  <div className="px-2 py-1 bg-[#0F62FE]/20 rounded-lg">
                    <span className="text-[10px] font-bold text-[#0F62FE]">ADMIN</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">More Options</h3>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowMoreMenu(false)}
                  className="p-2 text-gray-400 hover:text-white rounded-xl hover:bg-gray-700/50 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Navigation Grid */}
              <div className="p-4 overflow-y-auto max-h-[calc(75vh-130px)]">
                <div className="grid grid-cols-4 gap-3">
                  {secondaryNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    
                    return (
                      <motion.button
                        key={item.path}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSecondaryNavClick(item.path)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                          active 
                            ? 'bg-[#0F62FE]/20 border border-[#0F62FE]/30' 
                            : 'bg-gray-800/50 border border-gray-700/30 hover:bg-gray-700/50'
                        }`}
                      >
                        <Icon className={`w-6 h-6 ${active ? 'text-[#0F62FE]' : 'text-gray-400'}`} />
                        <span className={`text-[10px] mt-2 font-medium text-center leading-tight ${
                          active ? 'text-[#0F62FE]' : 'text-gray-400'
                        }`}>
                          {item.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Logout Button */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 hover:bg-red-500/20 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </motion.button>
              </div>

              {/* Safe area padding for iOS */}
              <div className="h-safe-area-bottom" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});

AdminBottomNavigation.displayName = 'AdminBottomNavigation';

export default AdminBottomNavigation;
