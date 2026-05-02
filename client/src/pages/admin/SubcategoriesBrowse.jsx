import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, BookOpen, Video, FileText, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const SubcategoriesBrowse = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses`);
      const coursesData = Array.isArray(response.data) ? response.data : [];
      // Only show courses with subcategories
      setCourses(coursesData.filter(c => c.subcategories && c.subcategories.length > 0));
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Browse by Subcategories</h1>
        <p className="text-gray-400">Explore course content organized by topics</p>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-white/5 border border-white/10 rounded-xl">
          <Layers className="w-16 h-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Subcategories Yet</h3>
          <p className="text-gray-400">Courses with subcategories will appear here</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {courses.map((course) => (
            <div key={course._id} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-blue-500/50 transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-10 h-10 text-blue-400" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-1">{course.title}</h2>
                  <p className="text-gray-400 text-sm">{course.description}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {course.subcategories.map((sub, idx) => (
                  <button
                    key={idx}
                    onClick={() => navigate(`/admin/courses/${course._id}/content`)}
                    className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/50 rounded-lg transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                        <Layers className="w-5 h-5 text-blue-400" />
                      </div>
                      <div className="text-left">
                        <div className="text-white font-semibold">{sub.name}</div>
                        {sub.description && (
                          <div className="text-gray-400 text-xs mt-0.5">{sub.description}</div>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-blue-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubcategoriesBrowse;
