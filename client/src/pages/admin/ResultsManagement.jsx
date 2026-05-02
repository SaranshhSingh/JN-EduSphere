import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const ResultsManagement = () => {
  const [results, setResults] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTest, setFilterTest] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchResults();
    fetchTests();
  }, []);

  const fetchResults = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/results/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        const data = response.data.data || [];
        // Ensure percentage exists and avoid divide-by-zero
        const withPercentage = data.map(r => {
          const total = r.test?.totalMarks || 1;
          const pct = total === 0 ? 0 : (r.marksObtained / total) * 100;
          return { ...r, percentage: pct };
        });
        setResults(withPercentage);
      } else {
        setResults([]);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      // Don't show alert on fetch, just log error
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/tests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setTests(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching tests:', error);
    }
  };

  const deleteResult = async (id) => {
    if (!window.confirm('Are you sure you want to delete this result?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/api/results/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setResults(results.filter(r => r._id !== id));
        alert('Result deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting result:', error);
      alert('Failed to delete result');
    }
  };

  const getStatusBadge = (percentage) => {
    if (percentage >= 80) return { label: 'Excellent', color: 'bg-green-500', textColor: 'text-green-100' };
    if (percentage >= 60) return { label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-100' };
    if (percentage >= 40) return { label: 'Average', color: 'bg-yellow-500', textColor: 'text-yellow-100' };
    return { label: 'Need Improvement', color: 'bg-red-500', textColor: 'text-red-100' };
  };

  const filteredResults = results.filter(result => {
    const matchesSearch = result.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         result.test?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTest = filterTest === 'all' || result.test?._id === filterTest;
    const percentage = result.percentage ?? ((result.marksObtained / (result.test?.totalMarks || 1)) * 100);
    let statusMatch = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'excellent') statusMatch = percentage >= 80;
      else if (filterStatus === 'good') statusMatch = percentage >= 60 && percentage < 80;
      else if (filterStatus === 'average') statusMatch = percentage >= 40 && percentage < 60;
      else if (filterStatus === 'need') statusMatch = percentage < 40;
    }
    return matchesSearch && matchesTest && statusMatch;
  });

  const stats = {
    total: results.length,
    passed: results.filter(r => r.passed).length,
    failed: results.filter(r => !r.passed).length,
    avgScore: results.length > 0 
      ? (results.reduce((sum, r) => sum + (r.percentage || 0), 0) / results.length).toFixed(1)
      : 0
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]" />
      </div>
    );
  }

  return (
    <div className="max-w-screen-lg p-4 mx-auto space-y-4 sm:p-6 md:p-8 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">Results Management</h1>
          <p className="mt-1 text-sm text-gray-400 md:text-base">View and manage test results</p>
        </div>
      </div>

      {/* Stats Cards - stacked on mobile */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 md:text-sm">Total Results</p>
            <p className="mt-1 text-2xl font-bold text-white md:text-3xl">{stats.total}</p>
          </div>
          <div className="bg-[#0F62FE]/20 p-2 md:p-3 rounded-lg">
            <svg className="w-6 h-6 md:w-8 md:h-8 text-[#0F62FE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 md:text-sm">Passed</p>
            <p className="mt-1 text-2xl font-bold text-green-500 md:text-3xl">{stats.passed}</p>
          </div>
          <div className="p-2 rounded-lg bg-green-500/20 md:p-3">
            <svg className="w-6 h-6 text-green-500 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 md:text-sm">Failed</p>
            <p className="mt-1 text-2xl font-bold text-red-500 md:text-3xl">{stats.failed}</p>
          </div>
          <div className="p-2 rounded-lg bg-red-500/20 md:p-3">
            <svg className="w-6 h-6 text-red-500 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-4 md:p-6 rounded-lg border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 md:text-sm">Average Score</p>
            <p className="text-2xl md:text-3xl font-bold text-[#FFB020] mt-1">{stats.avgScore}%</p>
          </div>
          <div className="bg-[#FFB020]/20 p-2 md:p-3 rounded-lg">
            <svg className="w-6 h-6 md:w-8 md:h-8 text-[#FFB020]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
      </div>

      {/* Filters - stacks on mobile */}
      <div className="bg-[#1a1f2e] p-3 md:p-4 rounded-lg border border-gray-800">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-4">
          <input
            type="text"
            placeholder="Search by student or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            aria-label="Search results"
          />
          <select
            value={filterTest}
            onChange={(e) => setFilterTest(e.target.value)}
            className="w-full bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            style={{colorScheme: 'dark'}}
            aria-label="Filter by test"
          >
            <option value="all" className="bg-gray-800 text-white">All Tests</option>
            {tests.map(test => (
              <option key={test._id} value={test._id} className="bg-gray-800 text-white">{test.title}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            style={{colorScheme: 'dark'}}
            aria-label="Filter by status"
          >
            <option value="all" className="bg-gray-800 text-white">All Status</option>
            <option value="excellent" className="bg-gray-800 text-white">Excellent (80%+)</option>
            <option value="good" className="bg-gray-800 text-white">Good (60-79%)</option>
            <option value="average" className="bg-gray-800 text-white">Average (40-59%)</option>
            <option value="need" className="bg-gray-800 text-white">Need Improvement (&lt;40%)</option>
          </select>
        </div>
      </div>

      {/* Results Table / Mobile Cards */}
      <div className="bg-[#1a1f2e] rounded-lg border border-gray-800 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full">
            <thead className="bg-[#0B1220]">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Student</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Test</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Score</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Percentage</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Time Taken</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-left text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredResults.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400">
                    No results found
                  </td>
                </tr>
              ) : (
                filteredResults.map((result) => {
                  const status = getStatusBadge(result.percentage || 0);
                  return (
                    <tr key={result._id} className="hover:bg-[#0B1220]/50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-white">{result.user?.name || 'Unknown'}</p>
                          <p className="text-sm text-gray-400">{result.user?.email || ''}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">{result.test?.title || 'Unknown Test'}</td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-white">
                          {result.marksObtained}/{result.test?.totalMarks || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 overflow-hidden bg-gray-700 rounded-full">
                            <div 
                              className={`h-2 rounded-full ${status.color}`}
                              style={{ width: `${Math.min(100, Math.max(0, result.percentage || 0))}%` }}
                            />
                          </div>
                          <span className="font-medium text-white">{(result.percentage || 0).toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${status.color} ${status.textColor} whitespace-nowrap`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {result.timeTaken ? `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {new Date(result.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => window.open(`/admin/results/${result._id}`, '_blank')}
                            className="text-[#0F62FE] hover:text-[#0F62FE]/80 transition-colors"
                            title="View Details"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => deleteResult(result._id)}
                            className="text-red-500 transition-colors hover:text-red-400"
                            title="Delete"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="p-3 space-y-3 md:hidden">
          {filteredResults.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-gray-400">No results found</p>
            </div>
          ) : (
            filteredResults.map((result) => {
              const status = getStatusBadge(result.percentage || 0);
              return (
                <div key={result._id} className="bg-[#0B1220] rounded-lg p-4 space-y-3 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{result.user?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-400 truncate">{result.user?.email || ''}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${status.color} ${status.textColor} whitespace-nowrap ml-2`}>
                      {status.label}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Test:</span>
                      <span className="ml-2 text-sm font-medium text-gray-300 truncate">{result.test?.title || 'Unknown Test'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Score:</span>
                      <span className="font-semibold text-white">{result.marksObtained}/{result.test?.totalMarks || 0}</span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-400">Percentage:</span>
                        <span className="font-medium text-white">{(result.percentage || 0).toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2 overflow-hidden bg-gray-700 rounded-full">
                        <div 
                          className={`h-2 rounded-full ${status.color}`}
                          style={{ width: `${Math.min(100, Math.max(0, result.percentage || 0))}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 text-sm border-t border-gray-700">
                      <span className="text-gray-400">
                        {result.timeTaken ? `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s` : 'N/A'}
                      </span>
                      <span className="text-gray-400">
                        {new Date(result.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-gray-700">
                    <button
                      onClick={() => window.open(`/admin/results/${result._id}`, '_blank')}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#0F62FE]/20 hover:bg-[#0F62FE]/30 text-[#0F62FE] rounded-lg transition-colors text-sm"
                      aria-label="View result"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      onClick={() => deleteResult(result._id)}
                      className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-red-400 transition-colors rounded-lg bg-red-500/10 hover:bg-red-500/20"
                      aria-label="Delete result"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultsManagement;
