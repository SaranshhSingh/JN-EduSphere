import mongoose from 'mongoose';
import Test from '../models/Test.js';
import Result from '../models/Result.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import Folder from '../models/Folder.js';
import UserProgress from '../models/UserProgress.js';

/**
 * Create test
 * @route POST /api/tests
 * @access Admin only
 */
export const createTest = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      courseId,
      course, // Also accept 'course' param
      folder, // Optional folder ID
      questions,
      duration,
      totalMarks,
      passingMarks,
      price,
      isFree,
      instructions,
      startDate,
      endDate,
      markingScheme // New: customizable marking scheme
    } = req.body;

    // Support both 'course' and 'courseId' params
    const cId = course || courseId;

    // Validate category
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category is required. Valid categories: SSC, RPSC, CTET, Railway, Other'
      });
    }

    // Handle instructions - convert array to string or use default
    let instructionsText = 'Read all questions carefully. Each question carries equal marks. There is no negative marking.';
    if (instructions) {
      if (Array.isArray(instructions)) {
        instructionsText = instructions.join(' ') || instructionsText;
      } else if (typeof instructions === 'string') {
        instructionsText = instructions;
      }
    }

    // Validate course if provided (and not empty/placeholder)
    if (cId && cId.trim() !== '' && cId !== 'optional_course_id_here') {
      // Check if valid ObjectId format
      if (!mongoose.Types.ObjectId.isValid(cId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid course ID format'
        });
      }

      const courseDoc = await Course.findById(cId);
      if (!courseDoc) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }
    }

    // Process marking scheme with defaults
    const processedMarkingScheme = {
      correctMarks: markingScheme?.correctMarks ?? 1,
      wrongMarks: markingScheme?.wrongMarks ?? 0,
      unattemptedMarks: markingScheme?.unattemptedMarks ?? 0
    };

    // Calculate total marks: questions count * correct marks per question
    const calculatedTotalMarks = totalMarks || (questions.length * processedMarkingScheme.correctMarks);

    // Prepare test data
    const testData = {
      title,
      description,
      category,
      questions,
      duration,
      markingScheme: processedMarkingScheme,
      totalMarks: calculatedTotalMarks,
      passingMarks: passingMarks || Math.ceil(calculatedTotalMarks * 0.4), // 40% default
      price: price || 0,
      isFree: isFree !== undefined ? isFree : true,
      instructions: instructionsText,
      startDate,
      endDate,
      createdBy: req.user.id
    };

    // Only add course if it's a valid ObjectId
    if (cId && cId.trim() !== '' && cId !== 'optional_course_id_here' && mongoose.Types.ObjectId.isValid(cId)) {
      testData.course = cId;
    }

    // Add folder if provided
    if (folder && mongoose.Types.ObjectId.isValid(folder)) {
      testData.folder = folder;
    }

    // Create test
    const test = await Test.create(testData);

    // If folder specified, add test reference to folder
    if (folder && mongoose.Types.ObjectId.isValid(folder)) {
      await Folder.findByIdAndUpdate(folder, {
        $push: { contents: { type: 'Test', item: test._id } }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Test created successfully',
      test
    });
  } catch (error) {
    console.error('Create test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create test',
      error: error.message
    });
  }
};

/**
 * Get all tests (with optional course filter)
 * @route GET /api/tests
 * @access Public
 */
export const getAllTests = async (req, res) => {
  try {
    const { course, courseId, folder, isActive, isFree } = req.query;

    let filter = {};
    
    // Support both 'course' and 'courseId' query params
    const cId = course || courseId;
    if (cId) filter.course = cId;
    
    // Folder filter: if 'folder' param exists
    if (folder !== undefined) {
      if (folder === 'null' || folder === '' || folder === null) {
        // Get tests at course root (no folder assigned)
        filter.folder = null;
      } else {
        // Get tests in specific folder
        filter.folder = folder;
      }
    }
    
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isFree !== undefined) filter.isFree = isFree === 'true';

    const tests = await Test.find(filter)
      .populate('course', 'title instructor')
      .populate('category', 'name description color icon')
      .populate('subcategory', 'name color icon')
      .populate('folder', 'name')
      .sort({ createdAt: -1 })
      .select('-questions'); // Don't send questions in list view

    res.status(200).json({
      success: true,
      count: tests.length,
      data: tests
    });
  } catch (error) {
    console.error('Get all tests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tests',
      error: error.message
    });
  }
};

/**
 * Get single test details (without answers for students)
 * @route GET /api/tests/:id
 * @access Public (enrolled students)
 */
export const getTest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const test = await Test.findById(id)
      .populate('course', 'title instructor thumbnail')
      .populate('category', 'name description color icon')
      .populate('subcategory', 'name color icon')
      .select('-__v');

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    // Check if user is admin
    const isAdmin = req.user?.role === 'admin';

    // Remove correct answers and explanations for students
    if (!isAdmin) {
      test.questions = test.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options,
        marks: q.marks
        // correctAnswer and explanation hidden
      }));
    }

    // Check if user has already attempted
    let attemptInfo = null;
    if (userId) {
      const previousAttempt = await Result.findOne({
        user: userId,
        test: id
      }).sort({ createdAt: -1 });

      attemptInfo = {
        hasAttempted: !!previousAttempt,
        lastAttempt: previousAttempt?.createdAt,
        score: previousAttempt?.marksObtained,
        percentage: previousAttempt?.percentage,
        passed: previousAttempt?.passed
      };
    }

    res.status(200).json({
      success: true,
      data: test,
      attemptInfo
    });
  } catch (error) {
    console.error('Get test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test',
      error: error.message
    });
  }
};

/**
 * Submit test and calculate result
 * @route POST /api/tests/:id/submit
 * @access Student only
 */
export const submitTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers, timeTaken, startedAt } = req.body;
    const userId = req.user.id;

  // Debug log removed

    const test = await Test.findById(id);
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    // Check if test is active
    if (!test.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Test is not active'
      });
    }

    // Validate answers format
    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers must be an array'
      });
    }

    // Get marking scheme from test (with defaults)
    const markingScheme = {
      correctMarks: test.markingScheme?.correctMarks ?? 1,
      wrongMarks: test.markingScheme?.wrongMarks ?? 0,
      unattemptedMarks: test.markingScheme?.unattemptedMarks ?? 0
    };

    // Evaluate answers using customizable marking scheme
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let unanswered = 0;
    let positiveMarks = 0;
    let negativeMarks = 0;

    const evaluatedAnswers = test.questions.map((question, index) => {
      const userAnswer = answers.find(a => a.questionId.toString() === question._id.toString());
      
      if (!userAnswer || userAnswer.selectedAnswer === undefined || userAnswer.selectedAnswer === null) {
        unanswered++;
        return {
          questionId: question._id,
          selectedAnswer: null,
          correctAnswer: question.correctAnswer,
          isCorrect: false,
          marks: markingScheme.unattemptedMarks
        };
      }

      const isCorrect = userAnswer.selectedAnswer === question.correctAnswer;
      
      if (isCorrect) {
        correctAnswers++;
        positiveMarks += markingScheme.correctMarks;
        return {
          questionId: question._id,
          selectedAnswer: userAnswer.selectedAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect: true,
          marks: markingScheme.correctMarks
        };
      } else {
        wrongAnswers++;
        negativeMarks += markingScheme.wrongMarks;
        return {
          questionId: question._id,
          selectedAnswer: userAnswer.selectedAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect: false,
          marks: -markingScheme.wrongMarks // Stored as negative
        };
      }
    });

    // Calculate final score: positive - negative + unattempted
    const unattemptedMarksTotal = unanswered * markingScheme.unattemptedMarks;
    const marksObtained = positiveMarks - negativeMarks + unattemptedMarksTotal;
    
    // Maximum possible marks
    const totalQuestions = test.questions.length;
    const maxPossibleMarks = totalQuestions * markingScheme.correctMarks;
    
    // Calculate percentage based on maximum possible
    const percentage = maxPossibleMarks > 0 ? (marksObtained / maxPossibleMarks) * 100 : 0;
    const passed = marksObtained >= test.passingMarks;

    // Create result with detailed breakdown
    const result = await Result.create({
      user: userId,
      test: id,
      answers: evaluatedAnswers,
      totalQuestions,
      attemptedQuestions: correctAnswers + wrongAnswers,
      correctAnswers,
      wrongAnswers,
      unanswered,
      positiveMarks,
      negativeMarks,
      markingSchemeUsed: markingScheme,
      marksObtained: parseFloat(marksObtained.toFixed(2)),
      totalMarks: test.totalMarks,
      maxPossibleMarks,
      percentage: parseFloat(Math.max(0, percentage).toFixed(2)),
      passed,
      timeTaken: timeTaken || 0,
      startedAt: startedAt || new Date(),
      submittedAt: new Date()
    });

    // Update test attempt count
    test.attemptCount += 1;
    await test.save();

    // Mark test as completed in user progress (if test belongs to a course)
    if (test.course) {
      try {
        const userProgress = await UserProgress.getOrCreate(userId, test.course);
        await userProgress.markTestCompleted(test._id);
      } catch (progressError) {
        console.error('Failed to update progress:', progressError);
        // Don't fail the submission if progress update fails
      }
    }

    res.status(200).json({
      success: true,
      message: `Test submitted successfully! You ${passed ? 'passed' : 'failed'} the test.`,
      result: {
        id: result._id,
        totalQuestions,
        attemptedQuestions: correctAnswers + wrongAnswers,
        correctAnswers,
        wrongAnswers,
        unanswered,
        positiveMarks,
        negativeMarks,
        marksObtained: parseFloat(marksObtained.toFixed(2)),
        totalMarks: test.totalMarks,
        maxPossibleMarks,
        percentage: parseFloat(Math.max(0, percentage).toFixed(2)),
        passed,
        passingMarks: test.passingMarks,
        markingScheme
      }
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit test',
      error: error.message
    });
  }
};

/**
 * Update test
 * @route PUT /api/tests/:id
 * @access Admin only
 */
export const updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    // If questions are not provided in the update, don't override existing questions
    // This allows metadata-only updates without affecting questions
    if (!updates.questions || updates.questions.length === 0) {
      delete updates.questions;
    }

    // Recalculate totalMarks if marking scheme or questions are updated
    if (updates.markingScheme && updates.questions) {
      updates.totalMarks = updates.questions.length * (updates.markingScheme.correctMarks || 1);
    }

    const test = await Test.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Test updated successfully',
      test
    });
  } catch (error) {
    console.error('Update test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update test',
      error: error.message
    });
  }
};

/**
 * Delete test
 * @route DELETE /api/tests/:id
 * @access Admin only
 */
export const deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findByIdAndDelete(id);
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    // Delete all results for this test
    await Result.deleteMany({ test: id });

    res.status(200).json({
      success: true,
      message: 'Test and all related results deleted successfully'
    });
  } catch (error) {
    console.error('Delete test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete test',
      error: error.message
    });
  }
};

/**
 * Get test leaderboard
 * @route GET /api/tests/:id/leaderboard
 * @access Public
 */
export const getTestLeaderboard = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;

    const results = await Result.find({ test: id })
      .populate('user', 'name email')
      .sort({ marksObtained: -1, timeTaken: 1 })
      .limit(parseInt(limit))
      .select('user marksObtained percentage timeTaken passed submittedAt');

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
};
