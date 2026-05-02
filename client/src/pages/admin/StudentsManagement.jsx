import { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, Download, Mail, 
  Eye, Trash2, CheckCircle, Ban,
  Calendar, BookOpen, TrendingUp
} from 'lucide-react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { API_URL } from '../../utils/constants';

const StudentsManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/auth/debug/all-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Students API response:', response.data);
      const studentData = response.data.allUsers?.filter(u => u.role !== 'admin') || [];
      setStudents(studentData);
      
      // Calculate stats
      setStats({
        total: studentData.length,
        active: studentData.filter(s => s.isVerified).length,
        inactive: studentData.filter(s => !s.isVerified).length,
        newThisMonth: studentData.filter(s => {
          const createdDate = new Date(s.createdAt);
          const now = new Date();
          return createdDate.getMonth() === now.getMonth() && 
                 createdDate.getFullYear() === now.getFullYear();
        }).length
      });
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportStudents = () => {
    const exportData = filteredStudents.map(student => ({
      Name: student.name,
      Email: student.email,
      Phone: student.phone || '',
      Status: student.isVerified ? 'Active' : 'Inactive',
      'Enrolled Courses': student.enrolledCourses?.length || 0,
      'Joined Date': new Date(student.createdAt).toLocaleDateString()
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `students_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.delete(`${API_URL}/api/auth/users/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          alert('Student deleted successfully');
          fetchStudents();
        }
      } catch (error) {
        console.error('Error deleting student:', error);
        const errorMsg = error.response?.data?.message || 'Failed to delete student';
        alert(errorMsg);
      }
    }
  };

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowDetailsModal(true);
  };

  const handleSendEmail = (student) => {
    window.location.href = `mailto:${student.email}?subject=Message from JN Edusphere Admin`;
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' ||
                         (filterStatus === 'active' && student.isVerified) ||
                         (filterStatus === 'inactive' && !student.isVerified);
    
    return matchesSearch && matchesFilter;
  });

  // eslint-disable-next-line no-unused-vars
  const StatCard = ({ icon: IconComponent, label, value, color }) => (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 md:p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-gray-400 text-xs md:text-sm mb-1 truncate">{label}</p>
          <h3 className="text-xl md:text-3xl font-bold text-white mb-1">{value}</h3>
        </div>
        <div className={`p-2 md:p-3 rounded-lg bg-${color}-500/10 flex-shrink-0`}>
          <IconComponent className={`w-5 h-5 md:w-6 md:h-6 text-${color}-400`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 md:space-y-6 px-2 md:px-0">
      {/* Header */}
      <div className="flex flex-col gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1 md:mb-2">Student Management</h1>
          <p className="text-sm md:text-base text-gray-400">Manage all registered students and their enrollments</p>
        </div>
        <button 
          onClick={handleExportStudents}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors w-full md:w-auto md:self-start"
        >
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          icon={Users}
          label="Total Students"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Active"
          value={stats.active}
          color="green"
        />
        <StatCard
          icon={Users}
          label="Inactive Students"
          value={stats.inactive}
          color="red"
        />
        <StatCard
          icon={Calendar}
          label="New This Month"
          value={stats.newThisMonth}
          color="purple"
          trend={12}
        />
      </div>

      {/* Filters & Search */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#0F62FE]/50 focus:ring-1 focus:ring-[#0F62FE]/20"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#0F62FE]/50"
              style={{colorScheme: 'dark'}}
            >
              <option value="all" className="bg-gray-800 text-white">All Students</option>
              <option value="active" className="bg-gray-800 text-white">Active Only</option>
              <option value="inactive" className="bg-gray-800 text-white">Inactive Only</option>
            </select>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportStudents}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
            Export
          </button>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#0F62FE] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No students found</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Student</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Enrolled</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Joined</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-white/5">
                {filteredStudents.map((student) => (
                  <tr
                    key={student._id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-[#0F62FE] to-[#0047AB] flex items-center justify-center text-white font-semibold">
                          {student.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="text-white font-medium">{student.name || 'Unknown'}</p>
                          <p className="text-gray-400 text-sm">ID: {student._id?.slice(-6)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300">{student.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      {student.isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                          <CheckCircle className="w-3 h-3" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full border border-red-500/20">
                          <Ban className="w-3 h-3" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-gray-300">
                        <BookOpen className="w-4 h-4" />
                        <span>{student.enrolledCourses?.length || 0} courses</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">
                        {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleViewDetails(student)}
                          className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleSendEmail(student)}
                          className="p-2 hover:bg-green-500/10 text-green-400 rounded-lg transition-colors"
                          title="Send Email"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteStudent(student._id)}
                          className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {filteredStudents.map((student) => (
              <div
                key={student._id}
                className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-[#0F62FE] to-[#0047AB] flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {student.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{student.name || 'Unknown'}</p>
                      <p className="text-gray-400 text-xs truncate">{student.email}</p>
                    </div>
                  </div>
                  {student.isVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20 flex-shrink-0">
                      <CheckCircle className="w-3 h-3" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full border border-red-500/20 flex-shrink-0">
                      <Ban className="w-3 h-3" />
                      Inactive
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-gray-300">
                    <BookOpen className="w-4 h-4" />
                    <span>{student.enrolledCourses?.length || 0} courses</span>
                  </div>
                  <p className="text-gray-400 text-xs">
                    {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>

                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => handleViewDetails(student)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#0F62FE]/20 hover:bg-[#0F62FE]/30 text-[#0F62FE] rounded-lg transition-colors text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                  <button
                    onClick={() => handleSendEmail(student)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </button>
                  <button
                    onClick={() => handleDeleteStudent(student._id)}
                    className="flex items-center justify-center px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>

      {/* Student Details Modal */}
      {showDetailsModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1a1f2e] border border-gray-700 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Student Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Name</label>
                  <p className="text-white font-medium">{selectedStudent.name}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Email</label>
                  <p className="text-white font-medium">{selectedStudent.email}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Phone</label>
                  <p className="text-white font-medium">{selectedStudent.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Status</label>
                  <p className="text-white font-medium">
                    {selectedStudent.isVerified ? (
                      <span className="text-green-400">Active</span>
                    ) : (
                      <span className="text-red-400">Inactive</span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Join Date</label>
                  <p className="text-white font-medium">
                    {selectedStudent.createdAt ? new Date(selectedStudent.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <label className="text-sm text-gray-400 mb-3 block">
                  Enrolled Courses ({selectedStudent.enrolledCourses?.length || 0})
                </label>
                {selectedStudent.enrolledCourses && selectedStudent.enrolledCourses.length > 0 ? (
                  <div className="space-y-2">
                    {selectedStudent.enrolledCourses.map((course, index) => (
                      <div key={course._id || index} className="p-3 bg-[#0F1419] border border-gray-700 rounded-lg">
                        <p className="text-white font-medium">{course.title}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No courses enrolled yet</p>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleSendEmail(selectedStudent)}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Send Email
                </button>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsManagement;
