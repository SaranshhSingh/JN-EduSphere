import { useState, useEffect } from 'react';
import { 
  LayoutDashboard,
  Users,
  BookOpen,
  Video,
  FileText,
  Radio,
  ClipboardList,
  Settings,
  Bell,
  BarChart3,
  DollarSign,
  Upload,
  LogOut,
  X,
  FolderOpen,
  Layers,
  ChevronDown,
  FolderTree,
  PlusCircle,
  List
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const AdminSidebar = ({ isMobileOpen = false, setIsMobileOpen = () => {} }) => {
  const [userData, setUserData] = useState(null);
  const [expandedMenus, setExpandedMenus] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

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

  // Auto-expand menu if a child is active
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/admin/courses') || path.includes('/admin/folders')) {
      setExpandedMenus(prev => ({ ...prev, courses: true }));
    }
    if (path.includes('/admin/notes') || path.includes('/admin/categories') || path.includes('/admin/subcategories') || path.includes('/admin/videos')) {
      setExpandedMenus(prev => ({ ...prev, content: true }));
    }
    if (path.includes('/admin/tests') || path.includes('/admin/results')) {
      setExpandedMenus(prev => ({ ...prev, tests: true }));
    }
  }, [location.pathname]);

  const toggleMenu = (menuKey) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // Navigation structure with dropdowns
  const navStructure = [
    { 
      type: 'single',
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      path: '/admin' 
    },
    { 
      type: 'single',
      icon: Users, 
      label: 'Students', 
      path: '/admin/students' 
    },
    {
      type: 'dropdown',
      key: 'courses',
      icon: BookOpen,
      label: 'Course Management',
      children: [
        { icon: List, label: 'All Courses', path: '/admin/courses' },
        { icon: FolderOpen, label: 'Categories', path: '/admin/categories' },
        { icon: Layers, label: 'Subcategories', path: '/admin/subcategories' },
      ]
    },
    {
      type: 'dropdown',
      key: 'content',
      icon: FileText,
      label: 'Content',
      children: [
        { icon: Video, label: 'Videos', path: '/admin/videos' },
        { icon: FileText, label: 'Notes / PDFs', path: '/admin/notes' },
      ]
    },
    {
      type: 'dropdown',
      key: 'tests',
      icon: ClipboardList,
      label: 'Tests & Results',
      children: [
        { icon: ClipboardList, label: 'All Tests', path: '/admin/tests' },
        { icon: PlusCircle, label: 'Create Test', path: '/admin/tests/create' },
        { icon: BarChart3, label: 'Results', path: '/admin/results' },
      ]
    },
    { 
      type: 'single',
      icon: Radio, 
      label: 'Live Classes', 
      path: '/admin/live' 
    },
    { 
      type: 'single',
      icon: DollarSign, 
      label: 'Payments', 
      path: '/admin/payments' 
    },
    { 
      type: 'single',
      icon: Upload, 
      label: 'Uploads', 
      path: '/admin/uploads' 
    },
    { 
      type: 'single',
      icon: Bell, 
      label: 'Announcements', 
      path: '/admin/announcements' 
    },
    { 
      type: 'single',
      icon: Settings, 
      label: 'Settings', 
      path: '/admin/settings' 
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  const handleNavClick = (item) => {
    if (isMobileOpen) setIsMobileOpen(false);
    navigate(item.path);
  };

  const isPathActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  const isDropdownActive = (children) => {
    return children.some(child => isPathActive(child.path));
  };

  // Single nav item component
  const SingleNavItem = ({ item }) => {
    const isActive = isPathActive(item.path);

    return (
      <Link 
        to={item.path} 
        onClick={() => isMobileOpen && setIsMobileOpen(false)}
        className={`
          flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-all duration-200
          ${isActive 
            ? 'bg-[#0F62FE] text-white shadow-lg shadow-blue-500/20' 
            : 'text-gray-400 hover:text-white hover:bg-white/5'
          }
        `}
      >
        <item.icon className="w-5 h-5" />
        <span className="text-sm font-medium">{item.label}</span>
      </Link>
    );
  };

  // Dropdown nav item component
  const DropdownNavItem = ({ item }) => {
    const isExpanded = expandedMenus[item.key];
    const hasActiveChild = isDropdownActive(item.children);

    return (
      <div className="mx-2">
        {/* Dropdown Header */}
        <button
          onClick={() => toggleMenu(item.key)}
          className={`
            w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-all duration-200
            ${hasActiveChild 
              ? 'bg-white/10 text-white' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
            }
          `}
        >
          <div className="flex items-center gap-3">
            <item.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{item.label}</span>
          </div>
          <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
            <ChevronDown className="w-4 h-4" />
          </div>
        </button>

        {/* Dropdown Children */}
        <div 
          className={`
            overflow-hidden transition-all duration-200 ease-in-out
            ${isExpanded ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'}
          `}
        >
          <div className="ml-4 pl-4 border-l border-white/10 space-y-1">
            {item.children.map((child, index) => {
              const isChildActive = location.pathname === child.path;
              
              return (
                <button
                  key={index}
                  onClick={() => handleNavClick(child)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200
                    ${isChildActive 
                      ? 'bg-[#0F62FE] text-white' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }
                  `}
                >
                  <child.icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{child.label}</span>
                  {child.note && (
                    <span className="text-[10px] text-gray-500">{child.note}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen w-64
          bg-[#0B1220] border-r border-white/10
          flex flex-col z-50 transition-transform duration-200
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center p-1">
              <img src="/jnedusphere.ico" alt="JN Edusphere" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">Admin</h1>
              <p className="text-gray-400 text-xs">JN Edusphere</p>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-1">
          {navStructure.map((item, index) => (
            item.type === 'dropdown' 
              ? <DropdownNavItem key={item.key} item={item} />
              : <SingleNavItem key={item.path || index} item={item} />
          ))}
        </nav>

        {/* User Section */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#FFB020] flex items-center justify-center text-white font-bold">
              {userData?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{userData?.name || 'Admin'}</p>
              <p className="text-gray-400 text-xs">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
