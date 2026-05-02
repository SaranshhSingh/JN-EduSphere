import Result from '../models/Result.js';
import Test from '../models/Test.js';
import User from '../models/User.js';

/**
 * Get all results (Admin only)
 * @route GET /api/results/all
 * @access Admin only
 */
export const getAllResults = async (req, res) => {
  try {
    const results = await Result.find()
      .populate('user', 'name email')
      .populate('test', 'title')
      .sort({ createdAt: -1 })
      .select('-answers -__v');

    // Calculate statistics
    const stats = {
      total: results.length,
      passed: results.filter(r => r.passed).length,
      failed: results.filter(r => !r.passed).length,
      avgScore: results.length > 0
        ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2)
        : 0
    };

    res.status(200).json({
      success: true,
      count: results.length,
      stats,
      data: results
    });
  } catch (error) {
    console.error('Get all results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch results',
      error: error.message
    });
  }
};

/**
 * Get result details with answers
 * @route GET /api/results/:id
 * @access Student (own result) or Admin
 */
export const getResult = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    const result = await Result.findById(id)
      .populate('user', 'name email')
      .populate('test', 'title totalMarks passingMarks questions')
      .select('-__v');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Check if user owns this result or is admin
    if (!isAdmin && result.user._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Add question details to answers
    const detailedAnswers = result.answers.map(answer => {
      const question = result.test.questions.find(
        q => q._id.toString() === answer.questionId.toString()
      );

      return {
        questionId: answer.questionId,
        question: question?.question || 'Question not found',
        options: question?.options || [],
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: answer.correctAnswer,
        isCorrect: answer.isCorrect,
        marks: answer.marks,
        explanation: question?.explanation || ''
      };
    });

    res.status(200).json({
      success: true,
      data: {
        ...result.toObject(),
        detailedAnswers
      }
    });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch result',
      error: error.message
    });
  }
};

/**
 * Get user's test history
 * @route GET /api/results/user/:userId
 * @access Student (own results) or Admin
 */
export const getUserResults = async (req, res) => {
  try {
    const { userId } = req.params;
    const requestingUserId = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    // Check authorization
    if (!isAdmin && userId !== requestingUserId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const results = await Result.find({ user: userId })
      .populate('test', 'title totalMarks passingMarks')
      .sort({ createdAt: -1 })
      .select('-answers -__v');

    // Calculate statistics
    const stats = {
      totalAttempts: results.length,
      passed: results.filter(r => r.passed).length,
      failed: results.filter(r => !r.passed).length,
      averagePercentage: results.length > 0
        ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2)
        : 0,
      totalCorrectAnswers: results.reduce((sum, r) => sum + r.correctAnswers, 0),
      totalWrongAnswers: results.reduce((sum, r) => sum + r.wrongAnswers, 0)
    };

    res.status(200).json({
      success: true,
      count: results.length,
      stats,
      data: results
    });
  } catch (error) {
    console.error('Get user results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user results',
      error: error.message
    });
  }
};

/**
 * Get all results for a test (Admin only)
 * @route GET /api/results/test/:testId
 * @access Admin only
 */
export const getTestResults = async (req, res) => {
  try {
    const { testId } = req.params;

    const results = await Result.find({ test: testId })
      .populate('user', 'name email')
      .sort({ marksObtained: -1, timeTaken: 1 })
      .select('-answers -__v');

    // Calculate test statistics
    const stats = {
      totalAttempts: results.length,
      passRate: results.length > 0
        ? ((results.filter(r => r.passed).length / results.length) * 100).toFixed(2)
        : 0,
      averageScore: results.length > 0
        ? (results.reduce((sum, r) => sum + r.marksObtained, 0) / results.length).toFixed(2)
        : 0,
      averagePercentage: results.length > 0
        ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2)
        : 0,
      highestScore: results.length > 0
        ? Math.max(...results.map(r => r.marksObtained))
        : 0,
      lowestScore: results.length > 0
        ? Math.min(...results.map(r => r.marksObtained))
        : 0
    };

    res.status(200).json({
      success: true,
      count: results.length,
      stats,
      data: results
    });
  } catch (error) {
    console.error('Get test results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test results',
      error: error.message
    });
  }
};

/**
 * Delete result (Admin only)
 * @route DELETE /api/results/:id
 * @access Admin only
 */
export const deleteResult = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Result.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Decrement test attempt count
    await Test.findByIdAndUpdate(result.test, {
      $inc: { attemptCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Result deleted successfully'
    });
  } catch (error) {
    console.error('Delete result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete result',
      error: error.message
    });
  }
};

/**
 * Get my results (logged-in user)
 * @route GET /api/results/my-results
 * @access Student only
 */
export const getMyResults = async (req, res) => {
  try {
    const userId = req.user._id;

    const results = await Result.find({ user: userId })
      .populate('test', 'title totalMarks passingMarks')
      .sort({ createdAt: -1 })
      .select('-answers -__v');

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('Get my results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch results',
      error: error.message
    });
  }
};

/**
 * Get performance analytics for user
 * @route GET /api/results/analytics/:userId
 * @access Student (own) or Admin
 */
export const getUserAnalytics = async (req, res) => {
  try {
    const { userId } = req.params;
    const requestingUserId = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    // Check authorization
    if (!isAdmin && userId !== requestingUserId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const results = await Result.find({ user: userId })
      .populate('test', 'title course')
      .sort({ createdAt: 1 });

    if (results.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No test attempts yet',
        analytics: {
          totalAttempts: 0,
          overallPerformance: 0,
          improvementRate: 0
        }
      });
    }

    // Performance over time
    const performanceTimeline = results.map(r => ({
      date: r.createdAt,
      test: r.test.title,
      percentage: r.percentage,
      passed: r.passed
    }));

    // Subject-wise performance (if tests are linked to courses)
    const subjectPerformance = {};
    results.forEach(r => {
      if (r.test.course) {
        if (!subjectPerformance[r.test.course]) {
          subjectPerformance[r.test.course] = {
            attempts: 0,
            totalPercentage: 0
          };
        }
        subjectPerformance[r.test.course].attempts++;
        subjectPerformance[r.test.course].totalPercentage += r.percentage;
      }
    });

    // Calculate improvement rate (comparing last 5 vs first 5 attempts)
    let improvementRate = 0;
    if (results.length >= 2) {
      const recentCount = Math.min(5, Math.floor(results.length / 2));
      const recentResults = results.slice(-recentCount);
      const oldResults = results.slice(0, recentCount);

      const recentAvg = recentResults.reduce((sum, r) => sum + r.percentage, 0) / recentCount;
      const oldAvg = oldResults.reduce((sum, r) => sum + r.percentage, 0) / recentCount;

      improvementRate = ((recentAvg - oldAvg) / oldAvg * 100).toFixed(2);
    }

    res.status(200).json({
      success: true,
      analytics: {
        totalAttempts: results.length,
        passedTests: results.filter(r => r.passed).length,
        failedTests: results.filter(r => !r.passed).length,
        overallPerformance: (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2),
        averageScore: (results.reduce((sum, r) => sum + r.marksObtained, 0) / results.length).toFixed(2),
        improvementRate: parseFloat(improvementRate),
        strongAreas: results.filter(r => r.percentage >= 75).length,
        weakAreas: results.filter(r => r.percentage < 50).length,
        performanceTimeline,
        subjectPerformance
      }
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};
