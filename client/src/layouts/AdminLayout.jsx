import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Menu, Bell, Shield } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminBottomNavigation from '../components/admin/AdminBottomNavigation';

const AdminLayout = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }

    try {
      const userData = JSON.parse(user);
      if (!userData || userData.role !== 'admin') {
        console.warn('Not admin user, redirecting to admin login');
        localStorage.clear();
        navigate('/admin/login', { replace: true });
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.clear();
      navigate('/admin/login', { replace: true });
    }
  }, [navigate, location.pathname]);

  // Get page title from route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/admin') return 'Dashboard';
    if (path.includes('/students')) return 'Student Management';
    if (path.includes('/courses')) return 'Course Management';
    if (path.includes('/videos')) return 'Video Management';
    if (path.includes('/notes')) return 'Notes Management';
    if (path.includes('/categories')) return 'Category Management';
    if (path.includes('/live')) return 'Live Classes';
    if (path.includes('/tests')) return 'Test Management';
    if (path.includes('/results')) return 'Results & Analytics';
    if (path.includes('/payments')) return 'Payment Management';
    if (path.includes('/uploads')) return 'File Uploads';
    if (path.includes('/announcements')) return 'Announcements';
    if (path.includes('/settings')) return 'Platform Settings';
    return 'Admin Panel';
  };

  return (
    <div className="flex min-h-screen bg-[#0B1220]">
      {/* Sidebar - Hidden on mobile/tablet, shown on desktop */}
      <div className="hidden lg:block">
        <AdminSidebar
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
        />
      </div>

      {/* Bottom Navigation - Shown on mobile/tablet only */}
      <AdminBottomNavigation />

      <div className="flex-1 flex flex-col min-h-screen pb-16 lg:pb-0">
        {/* Header - Simplified for mobile since bottom nav handles navigation */}
        <header className="flex items-center justify-between px-4 lg:px-8 py-4 border-b border-white/10 bg-[#0B1220] sticky top-0 z-30">
          {/* Title */}
          <div className="flex items-center gap-3">
            {/* Mobile: Show brand */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F62FE] to-purple-600 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
            </div>
            
            {/* Desktop: Show admin badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#0F62FE]/10 border border-[#0F62FE]/30 rounded-lg">
              <Shield className="w-4 h-4 text-[#0F62FE]" />
              <span className="text-[#0F62FE] text-xs font-semibold">ADMIN</span>
            </div>
            <h1 className="text-lg lg:text-2xl font-bold text-white">{getPageTitle()}</h1>
          </div>

          {/* Notifications */}
          <button className="relative p-2 hover:bg-white/5 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-400" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#FFB020] rounded-full" />
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 py-4 px-8 bg-[#0B1220]">
          <p className="text-gray-400 text-sm text-center">
            © 2025 JN Edusphere Admin Panel
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
