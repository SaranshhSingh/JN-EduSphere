import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Circle,
  AlertTriangle,
  Flag,
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const TakeTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testStarted, setTestStarted] = useState(false);

  useEffect(() => {
    fetchTestData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Timer countdown
  useEffect(() => {
    // Only auto-submit if test has actually started and timer expired
    if (timeRemaining <= 0 && testStarted && questions.length > 0) {
      handleAutoSubmit();
      return;
    }
    
    // Don't start timer if test hasn't loaded yet
    if (!testStarted || timeRemaining <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining, testStarted, questions.length]);

  const fetchTestData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/tests/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
  // Debug logs removed
      
      // Handle both response formats
      const testData = response.data.data || response.data;
      setTest(testData);
      
      // Questions are included in the test object
      const questionsData = testData.questions || [];
  // Debug logs removed
      setQuestions(questionsData);

      // Set timer (convert minutes to seconds)
      const duration = testData.duration || 60;
      setTimeRemaining(duration * 60);
      
      // Mark test as started
      setTestStarted(true);
    } catch (error) {
      console.error('Error fetching test:', error);
      alert(error.response?.data?.message || 'Failed to load test. Please make sure you are logged in.');
      setTest(null);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmit = useCallback(() => {
    if (!isSubmitting) {
      handleSubmit(true);
    }
  }, [isSubmitting]);

  const handleAnswerSelect = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const toggleFlag = (questionIndex) => {
    setFlagged((prev) => {
      const newFlagged = new Set(prev);
      if (newFlagged.has(questionIndex)) {
        newFlagged.delete(questionIndex);
      } else {
        newFlagged.add(questionIndex);
      }
      return newFlagged;
    });
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (isSubmitting) return;
    
    // Prevent submission if test hasn't loaded yet
    if (!test || questions.length === 0) {
  // Prevent submission before test loads
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // Convert answers object to array format expected by backend
      // Backend expects: [{ questionId, selectedAnswer }, ...]
      // Convert letter answers (A, B, C, D) to numbers (0, 1, 2, 3)
      const answerToIndex = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
      const answersArray = Object.keys(answers).map(questionId => ({
        questionId: questionId,
        selectedAnswer: answerToIndex[answers[questionId]]
      }));

  // Debug logs removed
      
      // Calculate time taken in seconds
      const timeTakenSeconds = (test?.duration || 60) * 60 - timeRemaining;
      
      // Submit to correct endpoint: /api/tests/:id/submit
      const response = await axios.post(
        `${API_URL}/api/tests/${id}/submit`,
        { 
          answers: answersArray,
          timeTaken: timeTakenSeconds,
          startedAt: new Date(Date.now() - (timeTakenSeconds * 1000))
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

  // Submission response handled; debug logs removed
      
      // Get result from backend response
      const resultData = response.data.result || response.data;
      const score = resultData.percentage || resultData.score || 0;
      const resultId = resultData.id || resultData._id;

      // Check if user is admin
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const isAdmin = user.role === 'admin';

      // Save result data to sessionStorage for persistence
      sessionStorage.setItem('lastTestResult', JSON.stringify({
        resultId,
        testId: id,
        score,
        timestamp: Date.now()
      }));

      // Navigate to appropriate results page
      if (isAdmin) {
        navigate(`/admin/results`);
      } else {
        navigate(`/results?testId=${id}&score=${score}&resultId=${resultId}`);
      }
    } catch (error) {
      console.error('Error submitting test:', error);
      alert(error.response?.data?.message || 'Failed to submit test. Please try again.');
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index) => {
    const question = questions[index];
    if (!question) return 'unanswered';
    
    if (answers[question._id]) return 'answered';
    if (flagged.has(index)) return 'flagged';
    return 'unanswered';
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="w-12 h-12 border-4 rounded-full border-blue-500/30 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  if (!test || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-950">
        <AlertTriangle className="w-16 h-16 mb-4 text-yellow-500" />
        <h2 className="mb-2 text-2xl font-bold text-white">Test not available</h2>
        <p className="mb-6 text-gray-400">This test doesn't have any questions yet.</p>
        <button
          onClick={() => navigate('/tests')}
          className="px-6 py-3 text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
        >
          Back to Tests
        </button>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-950">
      {/* Header */}
      <header className="px-4 py-4 bg-gray-900 border-b border-gray-800 md:px-6">
        <div className="flex items-center justify-between mx-auto max-w-7xl">
          {/* Test Info */}
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-white md:text-xl">{test.title}</h1>
            <span className="hidden text-sm text-gray-400 md:block">
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          {/* Timer, Marking & Exit */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Marking Scheme Indicator (Mobile) */}
            {test.markingScheme && (
              <div className="hidden sm:flex lg:hidden items-center gap-2 px-3 py-2 rounded-xl bg-gray-800 text-xs">
                <span className="text-green-400">+{test.markingScheme.correctMarks || 1}</span>
                {test.markingScheme.wrongMarks > 0 && (
                  <span className="text-red-400">-{test.markingScheme.wrongMarks}</span>
                )}
              </div>
            )}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${
                timeRemaining < 300
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span>{formatTime(timeRemaining)}</span>
            </div>
            <button
              onClick={() => setShowSubmitDialog(true)}
              className="p-2 text-gray-400 transition-colors hover:text-white hover:bg-gray-800 rounded-xl"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Question Area */}
        <div className="flex-1 p-4 overflow-y-auto md:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Question */}
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 mb-6 border border-gray-800 bg-gray-900/50 rounded-2xl md:p-8"
            >
              <div className="flex items-start justify-between mb-4">
                <h2 className="flex-1 text-xl font-bold text-white md:text-2xl">
                  {currentQ.question}
                </h2>
                <button
                  onClick={() => toggleFlag(currentQuestion)}
                  className="ml-4"
                >
                  <Flag
                    className={`w-6 h-6 ${
                      flagged.has(currentQuestion)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-500'
                    }`}
                  />
                </button>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQ.options?.map((option, index) => {
                  const optionKey = ['A', 'B', 'C', 'D'][index];
                  const isSelected = answers[currentQ._id] === optionKey;

                  return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleAnswerSelect(currentQ._id, optionKey)}
                      className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600'
                      } border-2`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-white' : 'border-gray-600'
                        }`}
                      >
                        {isSelected && <div className="w-3 h-3 bg-white rounded-full" />}
                      </div>
                      <span className="font-medium">{optionKey}.</span>
                      <span className="flex-1">{option}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 px-6 py-3 text-white transition-colors bg-gray-800 rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </button>

              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={() => setShowSubmitDialog(true)}
                  className="px-8 py-3 font-bold text-white transition-colors bg-green-600 rounded-xl hover:bg-green-700"
                >
                  Submit Test
                </button>
              ) : (
                <button
                  onClick={() =>
                    setCurrentQuestion((prev) => Math.min(questions.length - 1, prev + 1))
                  }
                  className="flex items-center gap-2 px-6 py-3 text-white transition-colors bg-blue-600 rounded-xl hover:bg-blue-700"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Palette (Desktop) */}
        <div className="hidden p-6 overflow-y-auto border-l border-gray-800 lg:block w-80 bg-gray-900/50">
          <h3 className="mb-4 text-lg font-bold text-white">Questions</h3>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <div className="p-3 text-center border rounded-lg bg-green-500/20 border-green-500/30">
              <div className="text-2xl font-bold text-green-400">
                {getAnsweredCount()}
              </div>
              <div className="text-xs text-gray-400">Answered</div>
            </div>
            <div className="p-3 text-center border rounded-lg bg-yellow-500/20 border-yellow-500/30">
              <div className="text-2xl font-bold text-yellow-400">{flagged.size}</div>
              <div className="text-xs text-gray-400">Flagged</div>
            </div>
            <div className="p-3 text-center border rounded-lg bg-gray-500/20 border-gray-500/30">
              <div className="text-2xl font-bold text-gray-400">
                {questions.length - getAnsweredCount()}
              </div>
              <div className="text-xs text-gray-400">Remaining</div>
            </div>
          </div>

          {/* Question Grid */}
          <div className="grid grid-cols-5 gap-2">
            {questions.map((_, index) => {
              const status = getQuestionStatus(index);
              const isCurrent = index === currentQuestion;

              return (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`aspect-square rounded-lg font-bold text-sm transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                      : status === 'answered'
                      ? 'bg-green-500/30 text-green-400 border border-green-500/50'
                      : status === 'flagged'
                      ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50'
                      : 'bg-gray-800 text-gray-400 border border-gray-700'
                  } hover:scale-105`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-gray-400">Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-yellow-400" />
              <span className="text-gray-400">Flagged</span>
            </div>
            <div className="flex items-center gap-2">
              <Circle className="w-4 h-4 text-gray-400" />
              <span className="text-gray-400">Not Answered</span>
            </div>
          </div>

          {/* Marking Scheme Info */}
          {test.markingScheme && (
            <div className="mt-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              <h4 className="text-sm font-semibold text-white mb-3">📝 Marking Scheme</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Correct Answer</span>
                  <span className="text-green-400 font-bold">+{test.markingScheme.correctMarks || 1}</span>
                </div>
                {test.markingScheme.wrongMarks > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Wrong Answer</span>
                    <span className="text-red-400 font-bold">-{test.markingScheme.wrongMarks}</span>
                  </div>
                )}
                {test.markingScheme.wrongMarks === 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Wrong Answer</span>
                    <span className="text-gray-400 font-bold">No penalty</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Unattempted</span>
                  <span className="text-yellow-400 font-bold">{test.markingScheme.unattemptedMarks || 0}</span>
                </div>
                <div className="border-t border-gray-700 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Marks</span>
                    <span className="text-blue-400 font-bold">{questions.length * (test.markingScheme.correctMarks || 1)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submit Dialog */}
      <AnimatePresence>
        {showSubmitDialog && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowSubmitDialog(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed z-50 w-full max-w-md p-8 mx-4 -translate-x-1/2 -translate-y-1/2 bg-gray-900 border border-gray-700 top-1/2 left-1/2 rounded-2xl"
            >
              <h2 className="mb-4 text-2xl font-bold text-white">Submit Test?</h2>
              <div className="mb-6 space-y-3 text-gray-300">
                <p>
                  You have answered <span className="font-bold text-white">{getAnsweredCount()}</span> out
                  of <span className="font-bold text-white">{questions.length}</span> questions.
                </p>
                {questions.length - getAnsweredCount() > 0 && (
                  <p className="flex items-center gap-2 text-yellow-400">
                    <AlertTriangle className="w-5 h-5" />
                    {questions.length - getAnsweredCount()} questions are unanswered!
                  </p>
                )}
                <p className="text-sm text-gray-400">
                  Are you sure you want to submit? You cannot change answers after submission.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSubmitDialog(false)}
                  className="flex-1 px-6 py-3 text-white transition-colors bg-gray-800 rounded-xl hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 font-bold text-white transition-colors bg-green-600 rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TakeTest;
