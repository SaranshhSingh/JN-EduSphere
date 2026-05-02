import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Edit, Trash2, Eye, Search, Filter, Clock, FileText, Upload,
  TrendingUp, CheckCircle, XCircle,
} from 'lucide-react';
import axios from 'axios';
import Papa from 'papaparse';
import { API_URL } from '../../utils/constants';

const ManageTests = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const categories = ['All', 'SSC', 'RPSC', 'CTET', 'Railway', 'Other'];
  const statuses = ['All', 'Active', 'Inactive'];

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/tests`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      console.log('Admin API Response:', response.data); // Debug log
      // The API returns { success, count, data: [...] }
      const testsData = response.data.data || response.data || [];
      setTests(testsData);
    } catch (error) {
      console.error('Error fetching tests:', error);
      alert('Failed to load tests');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (testId, testTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${testTitle}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/api/tests/${testId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      alert('Test deleted successfully!');
      fetchTests();
    } catch (error) {
      console.error('Error deleting test:', error);
      alert(error.response?.data?.message || 'Failed to delete test');
    }
  };

  const handleImportCSV = async () => {
    if (!csvFile) {
      alert('Please select a CSV file');
      return;
    }

    setImporting(true);
    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const token = localStorage.getItem('token');
          
          console.log('CSV Parsed:', results.data);
          
          // Group questions by test title
          const testGroups = {};
          
          for (const row of results.data) {
            // Skip empty rows
            if (!row.question || !row.correctAnswer || !row.title) {
              console.log('Skipping invalid row:', row);
              continue;
            }
            
            const testKey = row.title.trim();
            
            if (!testGroups[testKey]) {
              // Validate and normalize category
              const validCategories = ['SSC', 'RPSC', 'CTET', 'Railway', 'Other'];
              let category = row.category?.trim().toUpperCase() || 'OTHER';
              
              // Map common variations
              if (category === 'GENERAL') category = 'OTHER';
              if (!validCategories.includes(category)) category = 'Other';
              
              testGroups[testKey] = {
                title: row.title.trim(),
                description: row.description?.trim() || 'Imported from CSV',
                category: category,
                duration: parseInt(row.duration) || 60,
                totalMarks: 0, // Will calculate from questions
                passingMarks: 0,
                questions: []
              };
            }
            
            const marks = parseInt(row.marks) || 1;
            testGroups[testKey].totalMarks += marks;
            
            // Create options array
            const options = [row.option1, row.option2, row.option3, row.option4].filter(opt => opt && opt.trim());
            
            // Ensure we have at least 2 options
            if (options.length < 2) {
              console.log('Skipping question with insufficient options:', row.question);
              continue;
            }
            
            // Find correct answer index (0-3)
            let correctAnswerIndex = parseInt(row.correctAnswer);
            if (isNaN(correctAnswerIndex)) {
              // If correctAnswer is a string, find which option matches
              const correctText = row.correctAnswer.trim();
              correctAnswerIndex = options.findIndex(opt => opt.trim() === correctText);
              if (correctAnswerIndex === -1) {
                console.log(`Warning: Could not find correct answer "${correctText}" in options. Using first option.`);
                correctAnswerIndex = 0;
              }
            }
            
            // Ensure correctAnswerIndex is within valid range
            if (correctAnswerIndex < 0 || correctAnswerIndex >= options.length) {
              console.log(`Warning: correctAnswer ${correctAnswerIndex} out of range for ${options.length} options. Using 0.`);
              correctAnswerIndex = 0;
            }
            
            testGroups[testKey].questions.push({
              question: row.question.trim(),
              options: options,
              correctAnswer: correctAnswerIndex,
              marks: marks
            });
          }
          
          console.log('Test Groups:', testGroups);
          
          // Create tests one by one
          let successCount = 0;
          let errorDetails = [];
          
          for (const [testKey, testData] of Object.entries(testGroups)) {
            if (testData.questions.length === 0) continue;
            
            // Set passing marks to 40% of total
            testData.passingMarks = Math.ceil(testData.totalMarks * 0.4);
            
            try {
              console.log('Creating test:', JSON.stringify(testData, null, 2));
              const response = await axios.post(`${API_URL}/api/tests`, testData, {
                headers: { Authorization: `Bearer ${token}` }
              });
              console.log('Test created successfully:', response.data);
              successCount++;
            } catch (err) {
              console.error('Error creating test:', testKey);
              console.error('Error details:', err.response?.data);
              console.error('Test data that failed:', JSON.stringify(testData, null, 2));
              const errorMsg = err.response?.data?.message || err.message;
              errorDetails.push(`${testKey}: ${errorMsg}`);
            }
          }
          
          if (successCount > 0) {
            alert(`Successfully imported ${successCount} test(s) from CSV!`);
            setShowImportModal(false);
            setCsvFile(null);
            fetchTests();
          }
          
          if (errorDetails.length > 0) {
            alert(`Errors occurred:\n${errorDetails.join('\n')}`);
          }
        } catch (error) {
          console.error('Import error:', error);
          alert('Failed to import CSV: ' + (error.response?.data?.message || error.message));
        } finally {
          setImporting(false);
        }
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        alert('Failed to parse CSV file');
        setImporting(false);
      }
    });
  };

  const getFilteredTests = () => {
    if (!Array.isArray(tests)) return [];

    return tests.filter((test) => {
      const matchesSearch =
        test.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        test.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === 'All' || test.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && test.isActive) ||
        (statusFilter === 'Inactive' && !test.isActive);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  };

  const filteredTests = getFilteredTests();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 rounded-full border-blue-500/30 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6 md:mb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="mb-2 text-2xl md:text-3xl font-bold text-white">Manage Tests</h1>
          <p className="text-sm md:text-base text-gray-400">Create, edit, and manage all tests</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center justify-center gap-2 px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base text-white transition-colors bg-green-600 hover:bg-green-700 rounded-xl"
          >
            <Upload className="w-4 h-4 md:w-5 md:h-5" />
            <span>Import CSV</span>
          </button>
          <button
            onClick={() => navigate('/admin/tests/create')}
            className="flex items-center justify-center gap-2 px-4 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            <span>Create New Test</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
        <StatsCard
          icon={<FileText className="w-6 h-6" />}
          label="Total Tests"
          value={tests.length}
          color="blue"
        />
        <StatsCard
          icon={<CheckCircle className="w-6 h-6" />}
          label="Active Tests"
          value={tests.filter((t) => t.isActive).length}
          color="green"
        />
        <StatsCard
          icon={<XCircle className="w-6 h-6" />}
          label="Inactive Tests"
          value={tests.filter((t) => !t.isActive).length}
          color="red"
        />
        <StatsCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Total Attempts"
          value={tests.reduce((sum, t) => sum + (t.attemptCount || 0), 0)}
          color="purple"
        />
      </div>

      {/* Search and Filters */}
      <div className="p-6 mb-6 border border-gray-700 bg-gray-800/50 rounded-2xl">
        <div className="flex flex-col gap-4 md:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute w-5 h-5 text-gray-400 -translate-y-1/2 left-4 top-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tests..."
              className="w-full py-3 pl-12 pr-4 text-white bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute w-5 h-5 text-gray-400 -translate-y-1/2 left-4 top-1/2" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="py-3 pl-12 pr-8 text-white bg-gray-900 border border-gray-700 appearance-none cursor-pointer rounded-xl focus:outline-none focus:border-blue-500"
              style={{colorScheme: 'dark'}}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-gray-800 text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 text-white bg-gray-900 border border-gray-700 appearance-none cursor-pointer rounded-xl focus:outline-none focus:border-blue-500"
              style={{colorScheme: 'dark'}}
            >
              {statuses.map((status) => (
                <option key={status} value={status} className="bg-gray-800 text-white">
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tests Table/Grid */}
      {filteredTests.length === 0 ? (
        <div className="p-12 text-center border border-gray-700 bg-gray-800/50 rounded-2xl">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="mb-2 text-xl font-semibold text-gray-400">No tests found</h3>
          <p className="mb-6 text-gray-500">
            {searchQuery || categoryFilter !== 'All' || statusFilter !== 'All'
              ? 'Try adjusting your filters'
              : 'Create your first test to get started'}
          </p>
          {!searchQuery && categoryFilter === 'All' && statusFilter === 'All' && (
            <button
              onClick={() => navigate('/admin/tests/create')}
              className="px-6 py-3 font-semibold text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
            >
              Create Test
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden border border-gray-700 bg-gray-800/50 rounded-2xl">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-4 font-semibold text-left text-gray-300">Title</th>
                  <th className="px-6 py-4 font-semibold text-left text-gray-300">Category</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Questions</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Duration</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Marks</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Status</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Attempts</th>
                  <th className="px-6 py-4 font-semibold text-center text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredTests.map((test) => (
                  <tr
                    key={test._id}
                    className="transition-colors hover:bg-gray-800/50"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-white">{test.title}</p>
                        <p className="max-w-xs text-sm text-gray-400 truncate">
                          {test.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 text-sm text-blue-400 rounded-full bg-blue-500/20">
                        {test.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-white">
                      {test.questions?.length || 0}
                    </td>
                    <td className="px-6 py-4 text-center text-white">
                      <div className="flex items-center justify-center gap-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {test.duration} min
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-white">{test.totalMarks}</td>
                    <td className="px-6 py-4 text-center">
                      {test.isActive ? (
                        <span className="flex items-center justify-center gap-1 px-3 py-1 mx-auto text-sm text-green-400 rounded-full bg-green-500/20 w-fit">
                          <CheckCircle className="w-4 h-4" />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1 px-3 py-1 mx-auto text-sm text-red-400 rounded-full bg-red-500/20 w-fit">
                          <XCircle className="w-4 h-4" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center text-white">
                      {test.attemptCount || 0}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigate(`/tests/${test._id}`)}
                          className="p-2 text-gray-400 transition-colors rounded-lg hover:text-blue-400 hover:bg-blue-500/20"
                          title="View Test"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => navigate(`/admin/tests/${test._id}/edit`)}
                          className="p-2 text-gray-400 transition-colors rounded-lg hover:text-green-400 hover:bg-green-500/20"
                          title="Edit Test"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(test._id, test.title)}
                          className="p-2 text-gray-400 transition-colors rounded-lg hover:text-red-400 hover:bg-red-500/20"
                          title="Delete Test"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-gray-700 md:hidden">
            {filteredTests.map((test) => (
              <TestCard
                key={test._id}
                test={test}
                onEdit={() => navigate(`/admin/tests/${test._id}/edit`)}
                onDelete={() => handleDelete(test._id, test.title)}
                onView={() => navigate(`/tests/${test._id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-[#1a1f2e] border border-gray-800 rounded-xl p-6 max-w-md w-full">
            <h2 className="mb-4 text-2xl font-bold text-white">Import Tests from CSV</h2>
            <p className="mb-4 text-sm text-gray-400">
              CSV columns: title, description, category, duration, totalMarks, question, option1, option2, option3, option4, correctAnswer, marks, subject
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setCsvFile(null);
                }}
                className="px-6 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-[#0B1220] transition-colors"
                disabled={importing}
              >
                Cancel
              </button>
              <button
                onClick={handleImportCSV}
                disabled={!csvFile || importing}
                className="px-6 py-2 bg-[#0F62FE] text-white rounded-lg hover:bg-[#0F62FE]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {importing ? 'Importing...' : 'Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Stats Card Component
const StatsCard = ({ icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-green-500/20 text-green-400',
    red: 'bg-red-500/20 text-red-400',
    purple: 'bg-purple-500/20 text-purple-400',
  };

  return (
    <div className="p-6 border border-gray-700 bg-gray-800/50 rounded-2xl">
      <div className={`w-12 h-12 rounded-xl ${colorClasses[color]} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="mb-1 text-sm text-gray-400">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
};

// Mobile Test Card Component
const TestCard = ({ test, onEdit, onDelete, onView }) => {
  return (
    <div className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="mb-1 font-semibold text-white">{test.title}</h3>
          <p className="text-sm text-gray-400">{test.description}</p>
        </div>
        {test.isActive ? (
          <CheckCircle className="w-5 h-5 ml-2 text-green-400 shrink-0" />
        ) : (
          <XCircle className="w-5 h-5 ml-2 text-red-400 shrink-0" />
        )}
      </div>

      <div className="flex items-center gap-3 mb-4 text-sm text-gray-400">
        <span className="px-2 py-1 text-blue-400 rounded bg-blue-500/20">{test.category}</span>
        <span>{test.questions?.length || 0} Q</span>
        <span className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {test.duration} min
        </span>
        <span>{test.totalMarks} marks</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onView}
          className="flex items-center justify-center flex-1 gap-2 px-4 py-2 text-white transition-colors bg-gray-700 rounded-lg hover:bg-gray-600"
        >
          <Eye className="w-4 h-4" />
          View
        </button>
        <button
          onClick={onEdit}
          className="flex items-center justify-center flex-1 gap-2 px-4 py-2 text-white transition-colors bg-green-600 rounded-lg hover:bg-green-700"
        >
          <Edit className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ManageTests;
