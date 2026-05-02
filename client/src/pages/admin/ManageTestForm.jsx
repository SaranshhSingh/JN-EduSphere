import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Folder,
  FolderOpen,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

// Recursive folder tree picker component
const FolderTreePicker = ({ folders, selectedFolderId, onSelect, level = 0 }) => {
  const [expandedFolders, setExpandedFolders] = useState({});

  const toggleExpand = (folderId, e) => {
    e.stopPropagation();
    setExpandedFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  return (
    <div className="space-y-1">
      {folders.map((folder) => {
        const hasChildren = folder.children && folder.children.length > 0;
        const isExpanded = expandedFolders[folder._id];
        const isSelected = selectedFolderId === folder._id;

        return (
          <div key={folder._id}>
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? 'bg-blue-600/20 border border-blue-500 text-blue-400'
                  : 'hover:bg-gray-700/50 text-gray-300'
              }`}
              style={{ paddingLeft: `${level * 16 + 12}px` }}
              onClick={() => onSelect(folder)}
            >
              {hasChildren && (
                <button
                  type="button"
                  onClick={(e) => toggleExpand(folder._id, e)}
                  className="p-0.5 hover:bg-gray-600 rounded"
                >
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  />
                </button>
              )}
              {!hasChildren && <span className="w-5" />}
              {isExpanded ? (
                <FolderOpen className="w-4 h-4 text-yellow-400" />
              ) : (
                <Folder className="w-4 h-4 text-yellow-400" />
              )}
              <span className="text-sm">{folder.name}</span>
            </div>
            {hasChildren && isExpanded && (
              <FolderTreePicker
                folders={folder.children}
                selectedFolderId={selectedFolderId}
                onSelect={onSelect}
                level={level + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

const ManageTestForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Course and folder selection
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [folderTree, setFolderTree] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [folderBreadcrumb, setFolderBreadcrumb] = useState([]);

  // Test basic info
  const [testData, setTestData] = useState({
    title: '',
    description: '',
    category: 'SSC',
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    price: 0,
    isFree: true,
    instructions: 'Read all questions carefully. Each question carries equal marks. There is no negative marking.',
    isActive: true,
  });

  // Marking scheme (customizable scoring)
  const [markingScheme, setMarkingScheme] = useState({
    correctMarks: 1,
    wrongMarks: 0,
    unattemptedMarks: 0,
  });

  // Questions array - empty by default for edit mode, one empty question for create mode
  const [questions, setQuestions] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [originalQuestionsCount, setOriginalQuestionsCount] = useState(0);

  const categories = ['SSC', 'RPSC', 'CTET', 'Railway', 'Other'];

  // Fetch courses on mount
  useEffect(() => {
    fetchCourses();
  }, []);

  // Fetch folder tree when course changes - with proper validation
  useEffect(() => {
    // Validate that selectedCourseId is a valid non-empty string
    if (selectedCourseId && typeof selectedCourseId === 'string' && selectedCourseId.length > 10) {
      fetchFolderTree(selectedCourseId);
    } else {
      setFolderTree([]);
      // Only reset folder selection if we're clearing the course
      if (!selectedCourseId) {
        setSelectedFolderId('');
        setFolderBreadcrumb([]);
      }
    }
  }, [selectedCourseId]);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const coursesData = response.data.data || response.data || [];
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchFolderTree = async (courseId) => {
    // Validate courseId is a valid string before making API call
    if (!courseId || typeof courseId !== 'string' || courseId === '[object Object]') {
      console.warn('Invalid courseId provided to fetchFolderTree:', courseId);
      setFolderTree([]);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/api/folders/course/${courseId}/tree`);
      setFolderTree(response.data.data || []);
    } catch (error) {
      console.error('Error fetching folder tree:', error);
      setFolderTree([]);
    }
  };

  const handleCourseChange = (e) => {
    // Extract the value from the event (select onChange passes event, not value)
    const courseId = e?.target?.value ?? e;
    
    // Ensure we have a valid string ID
    const validCourseId = typeof courseId === 'string' ? courseId : '';
    
    setSelectedCourseId(validCourseId);
    setSelectedFolderId('');
    setFolderBreadcrumb([]);
  };

  const handleFolderSelect = (folder, path = []) => {
    setSelectedFolderId(folder._id);
    setFolderBreadcrumb([...path, folder]);
  };

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      fetchTest();
    } else {
      // Create mode - start with one empty question
      setQuestions([{
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        marks: 1,
        expanded: true,
      }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTest = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/tests/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      // Handle both response formats: response.data.data or response.data
      const test = response.data.data || response.data;

      setTestData({
        title: test.title || '',
        description: test.description || '',
        category: test.category || 'SSC',
        duration: test.duration || 60,
        totalMarks: test.totalMarks || 100,
        passingMarks: test.passingMarks || 40,
        price: test.price || 0,
        isFree: test.isFree !== false,
        instructions: test.instructions || '',
        isActive: test.isActive !== false,
      });

      // Load course and folder selection - ensure we get string IDs
      if (test.course) {
        // Handle both populated object and raw ID string
        let courseId;
        if (typeof test.course === 'string') {
          courseId = test.course;
        } else if (test.course._id) {
          courseId = typeof test.course._id === 'string' ? test.course._id : String(test.course._id);
        }
        
        if (courseId && typeof courseId === 'string') {
          setSelectedCourseId(courseId);
          // Folder will be loaded after course folders are fetched
          if (test.folder) {
            const folderId = typeof test.folder === 'string' ? test.folder : (test.folder._id || '');
            setSelectedFolderId(typeof folderId === 'string' ? folderId : String(folderId));
          }
        }
      }

      // Load marking scheme if exists
      if (test.markingScheme) {
        setMarkingScheme({
          correctMarks: test.markingScheme.correctMarks ?? 1,
          wrongMarks: test.markingScheme.wrongMarks ?? 0,
          unattemptedMarks: test.markingScheme.unattemptedMarks ?? 0,
        });
      }

      if (test.questions && test.questions.length > 0) {
        setOriginalQuestionsCount(test.questions.length);
        setQuestions(
          test.questions.map((q) => ({
            _id: q._id, // Preserve question ID for updates
            question: q.question || '',
            options: q.options || ['', '', '', ''],
            correctAnswer: q.correctAnswer ?? 0,
            explanation: q.explanation || '',
            marks: q.marks || 1,
            expanded: false,
          }))
        );
      } else {
        // No questions exist, start with empty array (don't force adding)
        setQuestions([]);
      }
    } catch (error) {
      console.error('Error fetching test:', error);
      alert('Failed to load test data');
    } finally {
      setLoading(false);
    }
  };

  const handleTestDataChange = (field, value) => {
    setTestData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleMarkingSchemeChange = (field, value) => {
    setMarkingScheme((prev) => ({ ...prev, [field]: value }));
  };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        marks: 1,
        expanded: true,
      },
    ]);
  };

  const removeQuestion = (index) => {
    // In create mode, must have at least one question
    // In edit mode, can remove all questions (existing ones preserved on server)
    if (!isEditMode && questions.length === 1) {
      alert('Test must have at least one question');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleQuestion = (index) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, expanded: !q.expanded } : q))
    );
  };

  const updateQuestion = (index, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qIndex, optIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i === qIndex) {
          const newOptions = [...q.options];
          newOptions[optIndex] = value;
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!testData.title.trim()) newErrors.title = 'Title is required';
    if (!testData.description.trim()) newErrors.description = 'Description is required';
    if (testData.duration < 1) newErrors.duration = 'Duration must be at least 1 minute';

    // Only validate questions if we're in create mode OR if questions were modified
    // In edit mode with no question changes, skip question validation
    if (!isEditMode && questions.length === 0) {
      newErrors.questions = 'At least one question is required';
    }

    // Only validate questions that exist and are being submitted
    questions.forEach((q, i) => {
      if (!q.question.trim()) {
        newErrors[`question_${i}`] = 'Question text is required';
      }
      q.options.forEach((opt, j) => {
        if (!opt.trim()) {
          newErrors[`question_${i}_option_${j}`] = 'All options must be filled';
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      alert('Please fix all errors before saving');
      return;
    }

    // Validate course and folder selection
    if (!selectedCourseId) {
      alert('Please select a course');
      return;
    }

    try {
      setSaving(true);

      // Build payload based on mode
      const payload = {
        ...testData,
        course: selectedCourseId,
        folder: selectedFolderId || null,
        markingScheme: {
          correctMarks: parseFloat(markingScheme.correctMarks) || 1,
          wrongMarks: parseFloat(markingScheme.wrongMarks) || 0,
          unattemptedMarks: parseFloat(markingScheme.unattemptedMarks) || 0,
        },
      };

      // Only include questions in payload if there are questions to send
      // In edit mode, if no questions in state, don't override existing ones
      if (questions.length > 0) {
        payload.questions = questions.map((q) => ({
          _id: q._id, // Preserve ID for existing questions
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          marks: q.marks,
        }));
        // Calculate total marks based on questions and marking scheme
        payload.totalMarks = questions.length * (parseFloat(markingScheme.correctMarks) || 1);
      }

      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (id) {
        await axios.put(`${API_URL}/api/tests/${id}`, payload, config);
        alert('Test updated successfully!');
      } else {
        await axios.post(`${API_URL}/api/tests`, payload, config);
        alert('Test created successfully!');
      }

      navigate('/admin/tests');
    } catch (error) {
      console.error('Error saving test:', error);
      alert(error.response?.data?.message || 'Failed to save test');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/admin/tests')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Tests
        </button>
        <h1 className="text-3xl font-bold text-white">
          {id ? 'Edit Test' : 'Create New Test'}
        </h1>
        {isEditMode && (
          <p className="text-gray-400 text-sm mt-2">
            ✏️ You can update only the fields you want. Existing questions ({originalQuestionsCount}) will be preserved unless you modify them below.
          </p>
        )}
      </div>

      {/* Course & Folder Selection */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-linear-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <Folder className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Location</h2>
            <p className="text-gray-400 text-sm">Select where this test will be organized</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Course Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <BookOpen className="w-4 h-4 inline mr-2" />
              Course *
            </label>
            <select
              value={selectedCourseId}
              onChange={handleCourseChange}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              style={{ colorScheme: 'dark' }}
            >
              <option value="">Select a course...</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id} className="bg-gray-800">
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          {/* Folder Display / Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Folder className="w-4 h-4 inline mr-2" />
              Folder (Optional)
            </label>
            {selectedCourseId ? (
              folderTree.length > 0 ? (
                <div className="text-gray-400 text-sm">
                  {selectedFolderId ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-gray-500">Path:</span>
                      {folderBreadcrumb.map((folder, idx) => (
                        <span key={folder._id} className="flex items-center gap-1">
                          <span className="text-blue-400">{folder.name}</span>
                          {idx < folderBreadcrumb.length - 1 && (
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                          )}
                        </span>
                      ))}
                      <button
                        type="button"
                        onClick={() => { setSelectedFolderId(''); setFolderBreadcrumb([]); }}
                        className="ml-2 text-red-400 hover:text-red-300 text-xs"
                      >
                        Clear
                      </button>
                    </div>
                  ) : (
                    <span className="text-gray-500">No folder selected (will be at course root)</span>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No folders in this course</p>
              )
            ) : (
              <p className="text-gray-500 text-sm">Select a course first</p>
            )}
          </div>
        </div>

        {/* Folder Tree Picker */}
        {selectedCourseId && folderTree.length > 0 && (
          <div className="mt-6 bg-gray-900/50 border border-gray-700 rounded-xl p-4 max-h-64 overflow-y-auto">
            <p className="text-gray-400 text-xs mb-3">Click a folder to select it:</p>
            <FolderTreePicker
              folders={folderTree}
              selectedFolderId={selectedFolderId}
              onSelect={handleFolderSelect}
              level={0}
            />
          </div>
        )}
      </div>

      {/* Test Info Form */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-bold text-white mb-6">Test Information</h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Test Title *
            </label>
            <input
              type="text"
              value={testData.title}
              onChange={(e) => handleTestDataChange('title', e.target.value)}
              className={`w-full px-4 py-3 bg-gray-900 border ${
                errors.title ? 'border-red-500' : 'border-gray-700'
              } rounded-xl text-white focus:outline-none focus:border-blue-500`}
              placeholder="e.g., SSC CGL Mock Test 2024"
            />
            {errors.title && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={testData.description}
              onChange={(e) => handleTestDataChange('description', e.target.value)}
              rows="3"
              className={`w-full px-4 py-3 bg-gray-900 border ${
                errors.description ? 'border-red-500' : 'border-gray-700'
              } rounded-xl text-white focus:outline-none focus:border-blue-500`}
              placeholder="Brief description of the test..."
            />
            {errors.description && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
            <select
              value={testData.category}
              onChange={(e) => handleTestDataChange('category', e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              style={{colorScheme: 'dark'}}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-gray-800 text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Duration (minutes) *
            </label>
            <input
              type="number"
              value={testData.duration}
              onChange={(e) => handleTestDataChange('duration', parseInt(e.target.value))}
              min="1"
              className={`w-full px-4 py-3 bg-gray-900 border ${
                errors.duration ? 'border-red-500' : 'border-gray-700'
              } rounded-xl text-white focus:outline-none focus:border-blue-500`}
            />
          </div>

          {/* Passing Marks */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Passing Marks
            </label>
            <input
              type="number"
              value={testData.passingMarks}
              onChange={(e) => handleTestDataChange('passingMarks', parseInt(e.target.value))}
              min="0"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Marking Scheme Section */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-bold text-white mb-2">Marking Scheme</h2>
        <p className="text-gray-400 text-sm mb-6">Configure how marks are calculated for this test</p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Correct Answer Marks */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Marks for Correct Answer
            </label>
            <input
              type="number"
              step="0.25"
              value={markingScheme.correctMarks}
              onChange={(e) => handleMarkingSchemeChange('correctMarks', parseFloat(e.target.value) || 0)}
              min="0"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-green-500"
              placeholder="e.g., 1, 2, 4"
            />
            <p className="text-green-400 text-xs mt-1">+{markingScheme.correctMarks} for each correct</p>
          </div>

          {/* Wrong Answer Marks (Negative Marking) */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Negative Marks for Wrong Answer
            </label>
            <input
              type="number"
              step="0.25"
              value={markingScheme.wrongMarks}
              onChange={(e) => handleMarkingSchemeChange('wrongMarks', parseFloat(e.target.value) || 0)}
              min="0"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500"
              placeholder="e.g., 0, 0.25, 0.33, 1"
            />
            <p className="text-red-400 text-xs mt-1">{markingScheme.wrongMarks > 0 ? `-${markingScheme.wrongMarks}` : 'No penalty'} for each wrong</p>
          </div>

          {/* Unattempted Marks */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Marks for Unattempted
            </label>
            <input
              type="number"
              step="0.25"
              value={markingScheme.unattemptedMarks}
              onChange={(e) => handleMarkingSchemeChange('unattemptedMarks', parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-yellow-500"
              placeholder="Usually 0"
            />
            <p className="text-yellow-400 text-xs mt-1">{markingScheme.unattemptedMarks !== 0 ? markingScheme.unattemptedMarks : 'No marks'} for unattempted</p>
          </div>
        </div>

        {/* Marking Scheme Preview */}
        <div className="mt-6 p-4 bg-gray-900 rounded-xl border border-gray-700">
          <h3 className="text-sm font-semibold text-white mb-3">📊 Scoring Preview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-3 bg-gray-800 rounded-lg">
              <p className="text-gray-400">Total Questions</p>
              <p className="text-2xl font-bold text-white">
                {questions.length > 0 ? questions.length : (isEditMode ? originalQuestionsCount : 0)}
              </p>
            </div>
            <div className="p-3 bg-gray-800 rounded-lg">
              <p className="text-gray-400">Max Marks</p>
              <p className="text-2xl font-bold text-green-400">
                {(questions.length > 0 ? questions.length : (isEditMode ? originalQuestionsCount : 0)) * markingScheme.correctMarks}
              </p>
            </div>
            <div className="p-3 bg-gray-800 rounded-lg">
              <p className="text-gray-400">Min Possible</p>
              <p className="text-2xl font-bold text-red-400">
                {markingScheme.wrongMarks > 0 ? -((questions.length > 0 ? questions.length : (isEditMode ? originalQuestionsCount : 0)) * markingScheme.wrongMarks) : 0}
              </p>
            </div>
            <div className="p-3 bg-gray-800 rounded-lg">
              <p className="text-gray-400">Passing Marks</p>
              <p className="text-2xl font-bold text-blue-400">{testData.passingMarks}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rest of the form continues... */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Free Test Toggle */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 cursor-pointer text-gray-300">
              <input
                type="checkbox"
                checked={testData.isFree}
                onChange={(e) => {
                  const isFree = e.target.checked;
                  handleTestDataChange('isFree', isFree);
                  if (isFree) handleTestDataChange('price', 0);
                }}
                className="w-4 h-4 rounded border-gray-600 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Free Test (No Payment Required)</span>
            </label>
          </div>

          {/* Price - Only show if not free */}
          {!testData.isFree && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Price (₹) *</label>
              <input
                type="number"
                value={testData.price}
                onChange={(e) => handleTestDataChange('price', parseFloat(e.target.value))}
                min="0"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* Active Toggle */}
          <div className="flex items-center">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={testData.isActive}
                onChange={(e) => handleTestDataChange('isActive', e.target.checked)}
                className="w-5 h-5 rounded bg-gray-900 border-gray-700 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-300">Active (visible to students)</span>
            </label>
          </div>

          {/* Instructions */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Instructions
            </label>
            <textarea
              value={testData.instructions}
              onChange={(e) => handleTestDataChange('instructions', e.target.value)}
              rows="3"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              placeholder="Test instructions for students..."
            />
          </div>
        </div>
      </div>

      {/* Questions Section */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">
              Questions ({questions.length})
            </h2>
            {isEditMode && questions.length === 0 && (
              <p className="text-gray-400 text-sm mt-1">
                No changes to questions. Existing {originalQuestionsCount} questions will be kept.
              </p>
            )}
          </div>
          <button
            onClick={addQuestion}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Question
          </button>
        </div>

        {questions.length === 0 && isEditMode ? (
          <div className="text-center py-8 bg-gray-900/50 rounded-xl border border-gray-700 border-dashed">
            <p className="text-gray-400 mb-2">Questions are unchanged</p>
            <p className="text-gray-500 text-sm">Click "Add Question" to modify or add new questions</p>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, index) => (
              <QuestionCard
                key={q._id || index}
                question={q}
                index={index}
                errors={errors}
                onToggle={() => toggleQuestion(index)}
                onRemove={() => removeQuestion(index)}
                onUpdate={updateQuestion}
                onUpdateOption={updateOption}
              />
            ))}
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Save className="w-5 h-5" />
          {saving ? 'Saving...' : id ? 'Update Test' : 'Create Test'}
        </button>

        <button
          onClick={() => navigate('/admin/tests')}
          className="px-8 py-4 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

// Question Card Component
const QuestionCard = ({ question, index, errors, onToggle, onRemove, onUpdate, onUpdateOption }) => {
  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800/50">
        <button
          onClick={onToggle}
          className="flex items-center gap-3 flex-1 text-left"
        >
          {question.expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
          <span className="text-white font-semibold">
            Question {index + 1}
            {question.question && `: ${question.question.substring(0, 50)}...`}
          </span>
        </button>
        <button
          onClick={onRemove}
          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Expanded Content */}
      {question.expanded && (
        <div className="p-4 space-y-4">
          {/* Question Text */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Question Text *
            </label>
            <textarea
              value={question.question}
              onChange={(e) => onUpdate(index, 'question', e.target.value)}
              rows="3"
              className={`w-full px-4 py-3 bg-gray-800 border ${
                errors[`question_${index}`] ? 'border-red-500' : 'border-gray-700'
              } rounded-xl text-white focus:outline-none focus:border-blue-500`}
              placeholder="Enter your question here..."
            />
            {errors[`question_${index}`] && (
              <p className="text-red-400 text-sm mt-1">{errors[`question_${index}`]}</p>
            )}
          </div>

          {/* Options */}
          <div className="grid md:grid-cols-2 gap-4">
            {question.options.map((opt, optIndex) => (
              <div key={optIndex}>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Option {optionLabels[optIndex]} *
                </label>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => onUpdateOption(index, optIndex, e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-800 border ${
                    errors[`question_${index}_option_${optIndex}`]
                      ? 'border-red-500'
                      : 'border-gray-700'
                  } rounded-xl text-white focus:outline-none focus:border-blue-500`}
                  placeholder={`Option ${optionLabels[optIndex]}`}
                />
              </div>
            ))}
          </div>

          {/* Correct Answer */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Correct Answer *
            </label>
            <div className="flex gap-4">
              {optionLabels.map((label, optIndex) => (
                <label key={optIndex} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`correct-${index}`}
                    checked={question.correctAnswer === optIndex}
                    onChange={() => onUpdate(index, 'correctAnswer', optIndex)}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Explanation (Optional)
            </label>
            <textarea
              value={question.explanation}
              onChange={(e) => onUpdate(index, 'explanation', e.target.value)}
              rows="2"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              placeholder="Explain why this answer is correct..."
            />
          </div>

          {/* Marks */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Marks
            </label>
            <input
              type="number"
              value={question.marks}
              onChange={(e) => onUpdate(index, 'marks', parseInt(e.target.value) || 1)}
              min="1"
              className="w-32 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTestForm;
