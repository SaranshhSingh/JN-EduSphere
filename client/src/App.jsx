import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/student/Dashboard';
import Courses from './pages/student/Courses';
import CourseDetail from './pages/student/CourseDetail';
import Tests from './pages/student/Tests';
import TakeTest from './pages/student/TakeTest';
import Results from './pages/student/Results';
import Videos from './pages/student/Videos';
import Notes from './pages/student/Notes';
import Payments from './pages/student/Payments';
import MyLearning from './pages/student/MyLearning';
import Announcements from './pages/student/Announcements';
import Profile from './pages/student/Profile';
import StudentSettings from './pages/student/Settings';
import LiveClasses from './pages/student/LiveClasses';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageTests from './pages/admin/ManageTests';
import ManageTestForm from './pages/admin/ManageTestForm';
import StudentsManagement from './pages/admin/StudentsManagement';
import CoursesManagement from './pages/admin/CoursesManagement';
import VideosManagement from './pages/admin/VideosManagement';
import NotesManagement from './pages/admin/NotesManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import LiveClassesManagement from './pages/admin/LiveClassesManagement';
import PaymentsManagement from './pages/admin/PaymentsManagement';
import ResultsManagement from './pages/admin/ResultsManagement';
import UploadsManagement from './pages/admin/UploadsManagement';
import AnnouncementsManagement from './pages/admin/AnnouncementsManagement';
import AdminSettings from './pages/admin/Settings';
import CourseContent from './pages/admin/CourseContent';
import FolderManagement from './pages/admin/FolderManagement';
import AdminSubcategoriesBrowse from './pages/admin/SubcategoriesBrowse';
import StudentSubcategoriesBrowse from './pages/student/SubcategoriesBrowse';

// Configure axios defaults on app load
const setupAxios = () => {
  // Set token from localStorage if exists
  const token = localStorage.getItem('token');
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // Response interceptor to handle token errors gracefully
  // Note: AuthContext handles the main auth logic, this is just a safety net
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      // Only log 401 errors, don't automatically logout
      // Let AuthContext handle auth state management
      if (error.response?.status === 401) {
        console.warn('401 Unauthorized:', error.config?.url);
        // Don't automatically redirect or clear storage here
        // AuthContext will handle this more gracefully
      }
      return Promise.reject(error);
    }
  );
};

setupAxios();

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/login" element={<AdminLogin />} />

        {/* Student Routes with Student Layout */}
        <Route path="/" element={<MainLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="my-learning" element={<MyLearning />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:id" element={<CourseDetail />} />
          {/* Enrolled course view - accessed from My Learning/Dashboard */}
          <Route path="course/:id" element={<CourseDetail />} />
          <Route path="tests" element={<Tests />} />
          <Route path="tests/:id" element={<TakeTest />} />
          {/* Alias route used by Results page and other places */}
          <Route path="take-test/:id" element={<TakeTest />} />
          <Route path="results" element={<Results />} />
          <Route path="results/:resultId" element={<Results />} />
          <Route path="videos" element={<Videos />} />
          <Route path="live" element={<LiveClasses />} />
          <Route path="notes" element={<Notes />} />
          <Route path="payments" element={<Payments />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="subcategories" element={<StudentSubcategoriesBrowse />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<StudentSettings />} />
        </Route>

        {/* Admin Routes with Admin Layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<StudentsManagement />} />
          <Route path="courses" element={<CoursesManagement />} />
          <Route path="courses/:courseId/content" element={<CourseContent />} />
          <Route path="courses/:courseId/folders" element={<FolderManagement />} />
          <Route path="videos" element={<VideosManagement />} />
          <Route path="notes" element={<NotesManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="subcategories" element={<AdminSubcategoriesBrowse />} />
          <Route path="live" element={<LiveClassesManagement />} />
          <Route path="tests" element={<ManageTests />} />
          <Route path="tests/create" element={<ManageTestForm />} />
          <Route path="tests/:id/edit" element={<ManageTestForm />} />
          <Route path="results" element={<ResultsManagement />} />
          <Route path="payments" element={<PaymentsManagement />} />
          <Route path="uploads" element={<UploadsManagement />} />
          <Route path="announcements" element={<AnnouncementsManagement />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>


      </Routes>
    </Router>
    </AuthProvider>
  );
}

export default App;
