// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: `${API_URL}/api/auth`,
  LOGIN: `${API_URL}/api/auth/user/login`,
  REGISTER: `${API_URL}/api/auth/user/register`,
  VERIFY: `${API_URL}/api/auth/user/verify`,
  PROFILE: `${API_URL}/api/auth/profile`,
  CHANGE_PASSWORD: `${API_URL}/api/auth/change-password`,
  
  // Courses
  COURSES: `${API_URL}/api/courses`,
  ENROLLED_COURSES: `${API_URL}/api/courses/enrolled`,
  
  // Videos
  VIDEOS: `${API_URL}/api/videos`,
  
  // Tests
  TESTS: `${API_URL}/api/tests`,
  
  // Results
  RESULTS: `${API_URL}/api/results`,
  
  // Payments
  PAYMENTS: `${API_URL}/api/payments`,
  PAYMENT_HISTORY: `${API_URL}/api/payments/history`,
  CREATE_INTENT: `${API_URL}/api/payments/create-intent`,
  
  // Notes
  NOTES: `${API_URL}/api/notes`,
  
  // Live Classes
  LIVE: `${API_URL}/api/live`,
  
  // Announcements
  ANNOUNCEMENTS: `${API_URL}/api/announcements`,
  
  // Categories
  CATEGORIES: `${API_URL}/api/categories`,
  
  // Upload
  UPLOAD: `${API_URL}/api/upload`,
  UPLOAD_THUMBNAIL: `${API_URL}/api/upload/thumbnail`,
  UPLOAD_PDF: `${API_URL}/api/upload/pdf`,
  
  // Settings
  SETTINGS: `${API_URL}/api/settings`,
};

export default API_URL;
