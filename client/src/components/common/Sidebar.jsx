import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  BookOpen, 
  ClipboardList, 
  Radio, 
  FileText, 
  Video, 
  BarChart3, 
  CreditCard, 
  Settings, 
  Shield,
  ChevronLeft,
  ChevronRight,
  User,
  LogOut,
  X,
  GraduationCap,
  Bell,
  Search,
  ChevronDown,
  Layers,
  FolderOpen,
  Play,
  FileQuestion,
  Trophy
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';

const Sidebar = ({ isAdmin = false, isMobileOpen = false, setIsMobileOpen = () => {}, onExpandChange = () => {} }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [userData, setUserData] = useState(null);
  const [expandedDropdowns, setExpandedDropdowns] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  // Debounce search query to prevent re-renders on every keystroke
  const debouncedSearchQuery = useDebounce(searchQuery, 200);

  // Load user data from localStorage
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

  // Notify parent when expansion state changes - memoized callback
  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => {
      const newState = !prev;
      onExpandChange(newState);
      return newState;
    });
  }, [onExpandChange]);

  // Navigation items for students - memoized with dropdown support
  const studentNavItems = useMemo(() => [
    { icon: Home, label: 'Dashboard', path: '/dashboard', keywords: 'home dashboard overview' },
    { icon: GraduationCap, label: 'My Learning', path: '/my-learning', keywords: 'learning courses enrolled' },
    { icon: BookOpen, label: 'Courses', path: '/courses', keywords: 'courses classes browse' },
    { 
      icon: FileText, 
      label: 'Study Materials', 
      keywords: 'study materials notes videos pdf',
      isDropdown: true,
      dropdownKey: 'materials',
      children: [
        { icon: Video, label: 'Videos', path: '/videos', keywords: 'videos recorded lectures' },
        { icon: FileText, label: 'Notes & PDFs', path: '/notes', keywords: 'notes pdf materials study' },
      ]
    },
    { 
      icon: ClipboardList, 
      label: 'Tests & Results', 
      keywords: 'test quiz exam practice results',
      isDropdown: true,
      dropdownKey: 'tests',
      children: [
        { icon: ClipboardList, label: 'All Tests', path: '/tests', keywords: 'test quiz exam practice' },
        { icon: BarChart3, label: 'My Results', path: '/results', keywords: 'results analytics progress scores' },
      ]
    },
    { icon: Radio, label: 'Live Classes', path: '/live', badge: 'LIVE', liveCount: 2, keywords: 'live stream class video' },
    { icon: Bell, label: 'Announcements', path: '/announcements', keywords: 'announcements notifications updates' },
    { icon: CreditCard, label: 'Payments', path: '/payments', keywords: 'payments buy purchase transactions' },
    { icon: Settings, label: 'Settings', path: '/settings', keywords: 'settings preferences account' },
  ], []);

  // Additional admin items - memoized
  const adminNavItems = useMemo(() => [
    ...studentNavItems,
    { icon: Shield, label: 'Manage Tests', path: '/admin/tests', isAdmin: true, keywords: 'admin manage tests' },
    { icon: Shield, label: 'Admin Panel', path: '/admin', isAdmin: true, keywords: 'admin dashboard panel' },
  ], [studentNavItems]);

  const navItems = useMemo(() => 
    isAdmin ? adminNavItems : studentNavItems
  , [isAdmin, adminNavItems, studentNavItems]);

  // Filter navigation items based on DEBOUNCED search - prevents re-renders on every keystroke
  const filteredNavItems = useMemo(() => {
    const query = debouncedSearchQuery.toLowerCase().trim();
    if (!query) return navItems;
    
    return navItems.filter(item => 
      item.label.toLowerCase().includes(query) ||
      item.keywords?.toLowerCase().includes(query) ||
      // Also check children for dropdown items
      item.children?.some(child => 
        child.label.toLowerCase().includes(query) ||
        child.keywords?.toLowerCase().includes(query)
      )
    );
  }, [navItems, debouncedSearchQuery]);

  // Memoized logout handler
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  // Memoized dropdown toggle handler
  const toggleDropdown = useCallback((key) => {
    setExpandedDropdowns(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  }, []);

  // Memoized handler for clearing search
  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  // Memoized handler for mobile menu close
  const handleMobileClose = useCallback(() => {
    setIsMobileOpen(false);
  }, [setIsMobileOpen]);

  // Check if any child path is active - memoized
  const isChildActive = useCallback((children) => {
    return children?.some(child => location.pathname === child.path);
  }, [location.pathname]);

  // Dropdown Nav Item Component
  const DropdownNavItem = ({ item, isCollapsed }) => {
    const isOpen = expandedDropdowns[item.dropdownKey];
    const hasActiveChild = isChildActive(item.children);

    if (isCollapsed) {
      // In collapsed mode, just show the icon as a simple link to first child
      return (
        <Link to={item.children[0]?.path} onClick={() => isMobileOpen && setIsMobileOpen(false)}>
          <motion.div
            className={`
              relative flex items-center justify-center px-4 py-3 mx-2 rounded-xl
              transition-all duration-200 cursor-pointer group
              ${hasActiveChild 
                ? 'bg-linear-to-r from-[#0F62FE]/20 to-[#0F62FE]/10 text-[#0F62FE]' 
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            <div className="absolute z-50 px-3 py-2 ml-2 text-xs text-white bg-gray-800 border border-gray-700 rounded-lg opacity-0 pointer-events-none left-full group-hover:opacity-100 whitespace-nowrap shadow-xl transition-opacity duration-200">
              {item.label}
            </div>
          </motion.div>
        </Link>
      );
    }

    return (
      <div className="mx-2">
        <motion.button
          onClick={() => toggleDropdown(item.dropdownKey)}
          className={`
            w-full relative flex items-center gap-3 px-4 py-3 rounded-xl
            transition-all duration-200 cursor-pointer
            ${hasActiveChild 
              ? 'bg-[#0F62FE]/10 text-[#0F62FE]' 
              : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }
          `}
          whileHover={{ scale: 1.02, x: 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <item.icon className="w-5 h-5 shrink-0" />
          <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="ml-4 mt-1 pl-4 border-l border-gray-700/50 space-y-1">
                {item.children.map((child, idx) => {
                  const isChildPathActive = location.pathname === child.path;
                  return (
                    <Link 
                      key={idx} 
                      to={child.path}
                      onClick={() => isMobileOpen && setIsMobileOpen(false)}
                    >
                      <motion.div
                        className={`
                          flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                          transition-all duration-200 cursor-pointer
                          ${isChildPathActive 
                            ? 'bg-[#0F62FE] text-white' 
                            : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                          }
                        `}
                        whileHover={{ x: 4 }}
                      >
                        <child.icon className="w-4 h-4" />
                        <span className="font-medium">{child.label}</span>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const NavItem = ({ item, isCollapsed }) => {
    // Handle dropdown items
    if (item.isDropdown) {
      return <DropdownNavItem item={item} isCollapsed={isCollapsed} />;
    }

    const isActive = location.pathname === item.path;
    const hasLiveBadge = item.badge === 'LIVE';

    return (
      <Link to={item.path} onClick={() => isMobileOpen && setIsMobileOpen(false)}>
        <motion.div
          className={`
            relative flex items-center gap-3 px-4 py-3 mx-2 rounded-xl
            transition-all duration-200 cursor-pointer group
            ${isActive 
              ? 'bg-linear-to-r from-[#0F62FE]/20 to-[#0F62FE]/10 text-[#0F62FE] shadow-lg shadow-[#0F62FE]/20' 
              : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }
          `}
          whileHover={{ scale: 1.02, x: 4 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Active indicator - gradient border */}
          {isActive && (
            <motion.div
              layoutId="activeIndicator"
              className="absolute top-0 bottom-0 left-0 w-1 rounded-r-full bg-linear-to-b from-[#0F62FE] to-[#0F62FE]/50"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}

          {/* Icon */}
          <div className="relative">
            <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#0F62FE]' : ''}`} />
            
            {/* Live indicator dot */}
            {hasLiveBadge && !isCollapsed && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"
              />
            )}
          </div>

          {/* Label with animation */}
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden text-sm font-medium whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Badge for live classes or notifications */}
          {item.badge && !isCollapsed && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`ml-auto px-2 py-0.5 text-xs font-semibold rounded-full ${
                hasLiveBadge 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-[#FFB020] text-gray-900'
              }`}
            >
              {hasLiveBadge && item.liveCount ? item.liveCount : item.badge}
            </motion.span>
          )}

          {/* Tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute z-50 px-3 py-2 ml-2 text-xs text-white bg-gray-800 border border-gray-700 rounded-lg opacity-0 pointer-events-none left-full group-hover:opacity-100 whitespace-nowrap shadow-xl transition-opacity duration-200">
              {item.label}
              {item.badge && (
                <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-[10px] rounded-full">
                  {item.badge}
                </span>
              )}
            </div>
          )}
        </motion.div>
      </Link>
    );
  };

  const SidebarContent = ({ isMobile = false }) => (
    <motion.div
      initial={false}
      animate={{ width: isMobile ? '100%' : (isExpanded ? 280 : 80) }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`
        ${isMobile ? 'w-full' : 'hidden md:flex fixed left-0 top-0 bottom-0'}
        flex flex-col h-screen bg-linear-to-b from-[#0B1220] to-[#1F2937]
        border-r border-gray-800/50 z-30 shadow-2xl
      `}
    >
      {/* Header with Brand */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800/50">
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-lg">
                <img src="/jnedusphere.ico" alt="JN Edusphere" className="w-full h-full object-contain p-1" />
              </div>
              <div>
                <span className="text-xl font-bold bg-linear-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  JN Edusphere
                </span>
                <p className="text-[10px] text-gray-500 font-medium">Learn & Achieve</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isMobile ? (
          <motion.button
            onClick={toggleExpanded}
            className="p-2 text-gray-400 transition-all rounded-lg hover:bg-gray-800/50 hover:text-[#0F62FE]"
            whileHover={{ scale: 1.1, rotate: isExpanded ? 0 : 180 }}
            whileTap={{ scale: 0.9 }}
          >
            {isExpanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </motion.button>
        ) : (
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 text-gray-400 rounded-lg hover:bg-gray-800/50 hover:text-red-400 transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Quick Search Bar */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 pt-4 pb-2"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Quick search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-800/50 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0F62FE]/50 focus:border-[#0F62FE]/50 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Items */}
      <nav className="flex-1 py-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        <div className="space-y-1">
          {filteredNavItems.length > 0 ? (
            filteredNavItems.map((item, index) => (
              <NavItem key={item.path || item.dropdownKey || index} item={item} isCollapsed={!isExpanded} />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-4 py-8 text-center text-gray-500 text-sm"
            >
              No matches found
            </motion.div>
          )}
        </div>
      </nav>

      {/* User Profile Section with Dropdown */}
      <div className="p-4 border-t border-gray-800/50">
        <motion.div
          className="relative"
        >
          <motion.button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-full flex items-center gap-3 px-3 py-3 transition-all cursor-pointer rounded-xl bg-gray-800/30 hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-center shrink-0 w-10 h-10 rounded-full bg-linear-to-br from-[#0F62FE] to-purple-600 ring-2 ring-[#0F62FE]/20">
              <User size={20} className="text-white" />
            </div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="flex-1 overflow-hidden text-left"
                >
                  <p className="text-sm font-semibold text-white truncate">
                    {userData?.name || 'Student'}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {userData?.email || 'student@edu.com'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {isExpanded && (
              <ChevronDown 
                className={`w-4 h-4 text-gray-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} 
              />
            )}
          </motion.button>

          {/* User Menu Dropdown */}
          <AnimatePresence>
            {showUserMenu && isExpanded && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-gray-900 border border-gray-800 rounded-xl shadow-xl overflow-hidden"
              >
                <Link to="/profile" onClick={() => setShowUserMenu(false)}>
                  <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors cursor-pointer">
                    <User size={16} className="text-gray-400" />
                    <span className="text-sm text-white">My Profile</span>
                  </div>
                </Link>
                <Link to="/settings" onClick={() => setShowUserMenu(false)}>
                  <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors cursor-pointer">
                    <Settings size={16} className="text-gray-400" />
                    <span className="text-sm text-white">Settings</span>
                  </div>
                </Link>
                <div className="border-t border-gray-800" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <LogOut size={16} className="text-red-400" />
                  <span className="text-sm text-red-400">Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <SidebarContent />

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 z-40 md:hidden bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 bottom-0 left-0 z-50 md:hidden w-80"
            >
              <SidebarContent isMobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// Export with React.memo to prevent unnecessary re-renders when parent updates
export default memo(Sidebar);
