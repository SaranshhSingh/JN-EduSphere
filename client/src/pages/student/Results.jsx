import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { API_URL } from '../../utils/constants';
import {
  CheckCircle,
  XCircle,
  Award,
  Clock,
  BookOpen,
  TrendingUp,
  Home,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  ChevronRight
} from 'lucide-react';

const Results = () => {
  const navigate = useNavigate();
  const { resultId: routeResultId } = useParams();
  const [searchParams] = useSearchParams();
  
  // Get resultId from route params or query params
  let resultId = routeResultId || searchParams.get('resultId');
  let testId = searchParams.get('testId');

  // State for list view
  const [allResults, setAllResults] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);

  // State for detail view
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [test, setTest] = useState(null);
  const [error, setError] = useState(null);
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());

  // Determine if we're in detail view or list view
  const isDetailView = !!(resultId);

  // Fetch all results for list view
  useEffect(() => {
    if (!isDetailView) {
      fetchAllResults();
    }
  }, [isDetailView]);

  // Fetch specific result for detail view
  useEffect(() => {
    if (isDetailView && resultId) {
      fetchResultData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultId, testId, isDetailView]);

  const fetchAllResults = async () => {
    try {
      setLoadingList(true);
      setListError(null);
      const token = localStorage.getItem('token');

      const response = await axios.get(
        `${API_URL}/api/results/my-results`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setAllResults(response.data.data || []);
    } catch (error) {
      console.error('Error fetching results:', error);
      setListError(error.response?.data?.message || 'Failed to load your test results');
    } finally {
      setLoadingList(false);
    }
  };

  const fetchResultData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');

      // Fetch result details
      const resultResponse = await axios.get(
        `${API_URL}/api/results/${resultId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const resultData = resultResponse.data.data || resultResponse.data;
      setResult(resultData);

      // Get testId from result if not provided
      const actualTestId = testId || resultData.test?._id || resultData.test;

      if (actualTestId) {
        // Fetch test details for questions
        const testResponse = await axios.get(
          `${API_URL}/api/tests/${actualTestId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setTest(testResponse.data.data || testResponse.data);
      }
    } catch (error) {
      console.error('Error fetching result:', error);
      setError(error.response?.data?.message || 'Failed to load test results');
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (index) => {
    setExpandedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const getOptionLabel = (index) => ['A', 'B', 'C', 'D'][index];

  const formatTime = (seconds) => {
    if (!seconds) return '0m 0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleResultClick = (result) => {
    const testId = result.test?._id || result.test;
    navigate(`/results/${result._id}?testId=${testId}`);
  };

  const handleBackToList = () => {
    navigate('/results');
    setResult(null);
    setTest(null);
    setError(null);
  };

  // =============== LIST VIEW ===============
  if (!isDetailView) {
    if (loadingList) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-950">
          <div className="w-12 h-12 border-4 rounded-full border-blue-500/30 border-t-blue-500 animate-spin" />
        </div>
      );
    }

    return (
      <div className="min-h-screen px-4 py-8 bg-gray-950 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="mb-2 text-3xl font-bold text-white">My Test Results</h1>
            <p className="text-gray-400">View all your attempted tests and their results</p>
          </motion.div>

          {/* Stats Summary */}
          {allResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 gap-4 mb-8 md:grid-cols-4"
            >
              <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total Tests</p>
                    <p className="text-xl font-bold text-white">{allResults.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Passed</p>
                    <p className="text-xl font-bold text-white">
                      {allResults.filter(r => r.passed).length}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/10">
                    <XCircle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Failed</p>
                    <p className="text-xl font-bold text-white">
                      {allResults.filter(r => !r.passed).length}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Avg Score</p>
                    <p className="text-xl font-bold text-white">
                      {allResults.length > 0 
                        ? (allResults.reduce((sum, r) => sum + (r.percentage || 0), 0) / allResults.length).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Results List */}
          {listError ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <AlertTriangle className="w-16 h-16 mb-4 text-yellow-500" />
              <h2 className="mb-2 text-xl font-bold text-white">Error Loading Results</h2>
              <p className="mb-6 text-gray-400">{listError}</p>
              <button
                onClick={fetchAllResults}
                className="px-6 py-3 text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
              >
                Try Again
              </button>
            </motion.div>
          ) : allResults.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 border border-gray-800 bg-gray-900/50 rounded-2xl"
            >
              <FileText className="w-16 h-16 mb-4 text-gray-600" />
              <h2 className="mb-2 text-xl font-bold text-white">No Results Yet</h2>
              <p className="max-w-md mb-6 text-center text-gray-400">
                You haven't attempted any tests yet. Start taking tests to see your results here.
              </p>
              <button
                onClick={() => navigate('/tests')}
                className="px-6 py-3 text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
              >
                Browse Tests
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              {allResults.map((result, index) => (
                <motion.div
                  key={result._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleResultClick(result)}
                  className="p-4 transition-all bg-gray-900 border border-gray-800 cursor-pointer rounded-xl sm:p-6 hover:border-blue-500/50 group"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    {/* Test Info */}
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${result.passed ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        {result.passed ? (
                          <Award className="w-6 h-6 text-green-500" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white transition-colors group-hover:text-blue-400">
                          {result.test?.title || 'Test'}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(result.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatTime(result.timeTaken)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Score & Status */}
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{(result.percentage || 0).toFixed(1)}%</p>
                        <p className="text-sm text-gray-400">
                          {result.marksObtained}/{result.totalMarks} marks
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        result.passed 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {result.passed ? 'PASSED' : 'FAILED'}
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-500 transition-colors group-hover:text-blue-400" />
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="flex flex-wrap gap-4 pt-4 mt-4 text-sm border-t border-gray-800">
                    <span className="flex items-center gap-1 text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      {result.correctAnswers} correct
                    </span>
                    <span className="flex items-center gap-1 text-red-400">
                      <XCircle className="w-4 h-4" />
                      {result.wrongAnswers} wrong
                    </span>
                    <span className="flex items-center gap-1 text-yellow-400">
                      <Clock className="w-4 h-4" />
                      {result.unanswered || 0} skipped
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // =============== DETAIL VIEW ===============
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="w-12 h-12 border-4 rounded-full border-blue-500/30 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-950">
        <AlertTriangle className="w-16 h-16 mb-4 text-yellow-500" />
        <h2 className="mb-2 text-2xl font-bold text-white">
          {error ? 'Error Loading Result' : 'Result not found'}
        </h2>
        <p className="max-w-md mb-6 text-center text-gray-400">
          {error || 'Unable to load this test result. It may not exist or you may not have permission to view it.'}
        </p>
        <div className="flex gap-4">
          <button
            onClick={handleBackToList}
            className="flex items-center gap-2 px-6 py-3 text-white transition-colors bg-gray-800 rounded-xl hover:bg-gray-700"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Results
          </button>
          <button
            onClick={() => navigate('/tests')}
            className="px-6 py-3 text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
          >
            Browse Tests
          </button>
        </div>
      </div>
    );
  }

  const testData = test || result.test;
  const testTitle = testData?.title || 'Test';
  const actualTestId = testData?._id || testId || result.test;

  return (
    <div className="min-h-screen px-4 py-8 bg-gray-950 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={handleBackToList}
          className="flex items-center gap-2 mb-6 text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to All Results
        </motion.button>

        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 mb-8 text-white bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="mb-2 text-3xl font-bold">Test Results</h1>
              <p className="text-blue-100">{testTitle}</p>
            </div>
            <div className={`p-4 rounded-full ${result.passed ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
              {result.passed ? (
                <Award className="w-12 h-12 text-green-300" />
              ) : (
                <XCircle className="w-12 h-12 text-red-300" />
              )}
            </div>
          </div>

          {/* Score Display */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <p className="mb-1 text-sm text-blue-100">Score</p>
              <p className="text-3xl font-bold">
                {(result.percentage || 0).toFixed(1)}%
              </p>
            </div>
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <p className="mb-1 text-sm text-blue-100">Marks</p>
              <p className="text-3xl font-bold">{result.marksObtained}/{result.totalMarks}</p>
            </div>
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <p className="mb-1 text-sm text-blue-100">Status</p>
              <p className="text-2xl font-bold">{result.passed ? 'PASSED' : 'FAILED'}</p>
            </div>
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <p className="mb-1 text-sm text-blue-100">Time Taken</p>
              <p className="text-2xl font-bold">{formatTime(result.timeTaken)}</p>
            </div>
          </div>
        </motion.div>

        {/* Statistics Cards */}
        <div className="grid gap-6 mb-8 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 bg-gray-900 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-xl">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Correct Answers</p>
                <p className="text-3xl font-bold text-white">{result.correctAnswers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 bg-gray-900 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-500/10 rounded-xl">
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Wrong Answers</p>
                <p className="text-3xl font-bold text-white">{result.wrongAnswers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 bg-gray-900 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-500/10 rounded-xl">
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Unanswered</p>
                <p className="text-3xl font-bold text-white">{result.unanswered || 0}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Score Breakdown */}
        {result.markingSchemeUsed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="p-6 mb-8 bg-gray-900 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-6 h-6 text-purple-500" />
              <h2 className="text-xl font-bold text-white">Score Breakdown</h2>
            </div>
            
            <div className="p-3 mb-4 rounded-lg bg-gray-800/50">
              <p className="mb-2 text-sm text-gray-400">Marking Scheme Applied</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-green-400">+{result.markingSchemeUsed.correctMarks} per correct</span>
                {result.markingSchemeUsed.wrongMarks > 0 ? (
                  <span className="text-red-400">-{result.markingSchemeUsed.wrongMarks} per wrong</span>
                ) : (
                  <span className="text-gray-400">No negative marking</span>
                )}
              </div>
            </div>
            
            <div className="grid gap-4 md:grid-cols-4">
              <div className="p-4 border bg-green-500/10 rounded-xl border-green-500/20">
                <p className="mb-1 text-sm text-green-400">Positive Marks</p>
                <p className="text-2xl font-bold text-green-400">+{result.positiveMarks || 0}</p>
              </div>
              
              <div className="p-4 border bg-red-500/10 rounded-xl border-red-500/20">
                <p className="mb-1 text-sm text-red-400">Negative Marks</p>
                <p className="text-2xl font-bold text-red-400">-{result.negativeMarks || 0}</p>
              </div>
              
              <div className="p-4 border bg-blue-500/10 rounded-xl border-blue-500/20">
                <p className="mb-1 text-sm text-blue-400">Final Score</p>
                <p className="text-2xl font-bold text-blue-400">{result.marksObtained}</p>
              </div>
              
              <div className="p-4 border bg-purple-500/10 rounded-xl border-purple-500/20">
                <p className="mb-1 text-sm text-purple-400">Percentage</p>
                <p className="text-2xl font-bold text-purple-400">{(result.percentage || 0).toFixed(1)}%</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Performance Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 mb-8 bg-gray-900 border border-gray-800 rounded-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-bold text-white">Performance Insights</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-gray-400">Accuracy Rate</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 overflow-hidden bg-gray-800 rounded-full">
                  <div
                    className="h-full transition-all duration-500 bg-gradient-to-r from-green-500 to-blue-500"
                    style={{ width: `${result.totalQuestions > 0 ? (result.correctAnswers / result.totalQuestions) * 100 : 0}%` }}
                  />
                </div>
                <span className="font-semibold text-white">
                  {result.totalQuestions > 0 ? ((result.correctAnswers / result.totalQuestions) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm text-gray-400">Attempted Questions</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 overflow-hidden bg-gray-800 rounded-full">
                  <div
                    className="h-full transition-all duration-500 bg-gradient-to-r from-purple-500 to-pink-500"
                    style={{ width: `${result.totalQuestions > 0 ? ((result.correctAnswers + result.wrongAnswers) / result.totalQuestions) * 100 : 0}%` }}
                  />
                </div>
                <span className="font-semibold text-white">
                  {result.correctAnswers + result.wrongAnswers}/{result.totalQuestions}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Question Review */}
        {testData?.questions && testData.questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="p-6 mb-8 bg-gray-900 border border-gray-800 rounded-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-blue-500" />
              <h2 className="text-xl font-bold text-white">Question Review</h2>
            </div>

            <div className="space-y-4">
              {testData.questions.map((question, index) => {
                const userAnswer = result.answers?.find(
                  (a) => a.questionId?.toString() === question._id?.toString()
                );
                const isExpanded = expandedQuestions.has(index);
                const isCorrect = userAnswer?.isCorrect;
                const wasAnswered = userAnswer?.selectedAnswer !== null && userAnswer?.selectedAnswer !== undefined;

                return (
                  <div
                    key={question._id || index}
                    className={`border-2 rounded-xl overflow-hidden transition-all ${
                      isCorrect
                        ? 'border-green-500/30 bg-green-500/5'
                        : wasAnswered
                        ? 'border-red-500/30 bg-red-500/5'
                        : 'border-yellow-500/30 bg-yellow-500/5'
                    }`}
                  >
                    <button
                      onClick={() => toggleQuestion(index)}
                      className="flex items-center justify-between w-full p-4 transition-colors hover:bg-white/5"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-2 rounded-lg ${
                            isCorrect
                              ? 'bg-green-500/20'
                              : wasAnswered
                              ? 'bg-red-500/20'
                              : 'bg-yellow-500/20'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : wasAnswered ? (
                            <XCircle className="w-5 h-5 text-red-500" />
                          ) : (
                            <Clock className="w-5 h-5 text-yellow-500" />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-white">Question {index + 1}</p>
                          <p className="text-sm text-gray-400">
                            {isCorrect ? 'Correct' : wasAnswered ? 'Incorrect' : 'Not Attempted'}
                          </p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 border-t border-gray-800">
                            <p className="mb-4 text-white">{question.question}</p>

                            <div className="space-y-2">
                              {question.options?.map((option, optIndex) => {
                                const isUserAnswer = userAnswer?.selectedAnswer === optIndex;
                                const isCorrectAnswer = question.correctAnswer === optIndex;

                                return (
                                  <div
                                    key={optIndex}
                                    className={`p-3 rounded-lg border-2 ${
                                      isCorrectAnswer
                                        ? 'border-green-500 bg-green-500/10'
                                        : isUserAnswer
                                        ? 'border-red-500 bg-red-500/10'
                                        : 'border-gray-700 bg-gray-800/50'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-gray-300">
                                        {getOptionLabel(optIndex)}.
                                      </span>
                                      <span className={isCorrectAnswer || isUserAnswer ? 'text-white' : 'text-gray-400'}>
                                        {option}
                                      </span>
                                      {isCorrectAnswer && (
                                        <CheckCircle className="w-4 h-4 ml-auto text-green-500" />
                                      )}
                                      {isUserAnswer && !isCorrectAnswer && (
                                        <XCircle className="w-4 h-4 ml-auto text-red-500" />
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {question.explanation && (
                              <div className="p-3 mt-4 border rounded-lg bg-blue-500/10 border-blue-500/30">
                                <p className="mb-1 text-sm font-semibold text-blue-300">Explanation:</p>
                                <p className="text-sm text-gray-300">{question.explanation}</p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleBackToList}
            className="flex items-center justify-center flex-1 gap-2 px-6 py-4 font-semibold text-white transition-colors bg-gray-800 rounded-xl hover:bg-gray-700"
          >
            <ArrowLeft className="w-5 h-5" />
            All Results
          </button>
          <button
            onClick={() => navigate('/tests')}
            className="flex items-center justify-center flex-1 gap-2 px-6 py-4 font-semibold text-white transition-colors bg-gray-700 rounded-xl hover:bg-gray-600"
          >
            <Home className="w-5 h-5" />
            Browse Tests
          </button>
          {actualTestId && (
            <button
              onClick={() => navigate(`/take-test/${actualTestId}`)}
              className="flex items-center justify-center flex-1 gap-2 px-6 py-4 font-semibold text-white transition-colors bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl hover:from-blue-700 hover:to-purple-700"
            >
              <RotateCcw className="w-5 h-5" />
              Retry Test
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
