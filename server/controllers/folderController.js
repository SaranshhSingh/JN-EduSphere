import Folder from '../models/Folder.js';
import Note from '../models/Note.js';
import Video from '../models/Video.js';
import Test from '../models/Test.js';
import Course from '../models/Course.js';
import mongoose from 'mongoose';

/**
 * Create a new folder
 * @route POST /api/folders
 * @access Admin only
 */
export const createFolder = async (req, res) => {
  try {
    const { name, description, courseId, parentId, contentType, order, color, icon } = req.body;

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Validate parent folder if provided
    if (parentId) {
      const parentFolder = await Folder.findById(parentId);
      if (!parentFolder) {
        return res.status(404).json({
          success: false,
          message: 'Parent folder not found'
        });
      }
      // Ensure parent folder belongs to same course
      if (parentFolder.course.toString() !== courseId) {
        return res.status(400).json({
          success: false,
          message: 'Parent folder must belong to the same course'
        });
      }
    }

    const folder = await Folder.create({
      name,
      description,
      course: courseId,
      parent: parentId || null,
      contentType: contentType || 'mixed',
      order: order || 0,
      color,
      icon,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Folder created successfully',
      data: folder
    });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create folder',
      error: error.message
    });
  }
};

/**
 * Get all folders for a course (flat list)
 * @route GET /api/folders/course/:courseId
 * @access Public
 */
export const getCourseFolders = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { parentId, contentType } = req.query;

    const filter = { course: courseId, isActive: true };
    
    // If parentId is explicitly null or 'null' or not provided, get root folders
    if (parentId === 'null' || parentId === null) {
      filter.parent = null;
    } else if (parentId) {
      filter.parent = parentId;
    }
    
    if (contentType) {
      filter.contentType = contentType;
    }

    const folders = await Folder.find(filter)
      .populate('createdBy', 'name')
      .sort({ order: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: folders.length,
      data: folders
    });
  } catch (error) {
    console.error('Get course folders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch folders',
      error: error.message
    });
  }
};

/**
 * Get folder tree for a course (nested structure)
 * @route GET /api/folders/course/:courseId/tree
 * @access Public
 */
export const getFolderTree = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { contentType } = req.query;

    const filter = { course: courseId, isActive: true };
    if (contentType) {
      filter.contentType = { $in: [contentType, 'mixed'] };
    }

    const allFolders = await Folder.find(filter)
      .sort({ order: 1, name: 1 })
      .lean();

    // Build tree structure
    const buildTree = (folders, parentId = null) => {
      return folders
        .filter(folder => {
          if (parentId === null) {
            return folder.parent === null;
          }
          return folder.parent && folder.parent.toString() === parentId.toString();
        })
        .map(folder => ({
          ...folder,
          children: buildTree(folders, folder._id)
        }));
    };

    const tree = buildTree(allFolders);

    res.status(200).json({
      success: true,
      data: tree
    });
  } catch (error) {
    console.error('Get folder tree error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch folder tree',
      error: error.message
    });
  }
};

/**
 * Get single folder with contents
 * @route GET /api/folders/:id
 * @access Public
 */
export const getFolder = async (req, res) => {
  try {
    const { id } = req.params;

    const folder = await Folder.findById(id)
      .populate('createdBy', 'name')
      .populate('parent', 'name');

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Get child folders
    const children = await Folder.find({ parent: id, isActive: true })
      .sort({ order: 1, name: 1 });

    // Get contents based on content type
    let notes = [];
    let videos = [];
    let tests = [];

    if (folder.contentType === 'notes' || folder.contentType === 'mixed') {
      notes = await Note.find({ folder: id }).sort({ order: 1 });
    }
    if (folder.contentType === 'videos' || folder.contentType === 'mixed') {
      videos = await Video.find({ folder: id }).sort({ order: 1 });
    }
    // Always fetch tests - they can be placed in any folder
    tests = await Test.find({ folder: id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...folder.toObject(),
        children,
        notes,
        videos,
        tests
      }
    });
  } catch (error) {
    console.error('Get folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch folder',
      error: error.message
    });
  }
};

/**
 * Update folder
 * @route PUT /api/folders/:id
 * @access Admin only
 */
export const updateFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, parentId, contentType, order, color, icon, isActive } = req.body;

    const folder = await Folder.findById(id);
    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Prevent moving folder into itself or its descendants
    if (parentId && parentId !== 'null') {
      if (parentId === id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move folder into itself'
        });
      }
      
      // Check if new parent is a descendant of this folder
      const isDescendant = await checkIsDescendant(id, parentId);
      if (isDescendant) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move folder into its own descendant'
        });
      }
    }

    // Update fields
    if (name !== undefined) folder.name = name;
    if (description !== undefined) folder.description = description;
    if (parentId !== undefined) folder.parent = parentId === 'null' ? null : parentId;
    if (contentType !== undefined) folder.contentType = contentType;
    if (order !== undefined) folder.order = order;
    if (color !== undefined) folder.color = color;
    if (icon !== undefined) folder.icon = icon;
    if (isActive !== undefined) folder.isActive = isActive;

    await folder.save();

    // Update paths of all descendants if parent changed
    if (parentId !== undefined) {
      await updateDescendantPaths(folder);
    }

    res.status(200).json({
      success: true,
      message: 'Folder updated successfully',
      data: folder
    });
  } catch (error) {
    console.error('Update folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update folder',
      error: error.message
    });
  }
};

/**
 * Delete folder (and optionally its contents)
 * @route DELETE /api/folders/:id
 * @access Admin only
 */
export const deleteFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteContents } = req.query;

    const folder = await Folder.findById(id);
    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Get all descendant folders
    const descendants = await getAllDescendants(id);
    const allFolderIds = [id, ...descendants.map(d => d._id)];

    if (deleteContents === 'true') {
      // Delete all contents in this folder and descendants
      await Note.deleteMany({ folder: { $in: allFolderIds } });
      await Video.deleteMany({ folder: { $in: allFolderIds } });
      await Test.deleteMany({ folder: { $in: allFolderIds } });
      
      // Delete all descendant folders
      await Folder.deleteMany({ _id: { $in: allFolderIds } });
    } else {
      // Move contents to parent folder or unlink
      const newParent = folder.parent;
      
      await Note.updateMany({ folder: { $in: allFolderIds } }, { folder: newParent });
      await Video.updateMany({ folder: { $in: allFolderIds } }, { folder: newParent });
      await Test.updateMany({ folder: { $in: allFolderIds } }, { folder: newParent });
      
      // Move child folders to parent
      await Folder.updateMany({ parent: id }, { parent: newParent });
      
      // Delete only this folder
      await Folder.findByIdAndDelete(id);
    }

    res.status(200).json({
      success: true,
      message: 'Folder deleted successfully'
    });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete folder',
      error: error.message
    });
  }
};

/**
 * Move folder to new parent
 * @route PUT /api/folders/:id/move
 * @access Admin only
 */
export const moveFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { newParentId } = req.body;

    const folder = await Folder.findById(id);
    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Validate new parent
    if (newParentId && newParentId !== 'null') {
      if (newParentId === id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move folder into itself'
        });
      }

      const newParent = await Folder.findById(newParentId);
      if (!newParent) {
        return res.status(404).json({
          success: false,
          message: 'Target folder not found'
        });
      }

      // Ensure same course
      if (newParent.course.toString() !== folder.course.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move folder to a different course'
        });
      }

      // Check if new parent is a descendant
      const isDescendant = await checkIsDescendant(id, newParentId);
      if (isDescendant) {
        return res.status(400).json({
          success: false,
          message: 'Cannot move folder into its own descendant'
        });
      }
    }

    folder.parent = newParentId === 'null' ? null : newParentId;
    await folder.save();
    await updateDescendantPaths(folder);

    res.status(200).json({
      success: true,
      message: 'Folder moved successfully',
      data: folder
    });
  } catch (error) {
    console.error('Move folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to move folder',
      error: error.message
    });
  }
};

/**
 * Import/duplicate folder to another course
 * @route POST /api/folders/:id/import
 * @access Admin only
 */
export const importFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetCourseId, targetParentId } = req.body;

    const sourceFolder = await Folder.findById(id);
    if (!sourceFolder) {
      return res.status(404).json({
        success: false,
        message: 'Source folder not found'
      });
    }

    // Validate target course
    const targetCourse = await Course.findById(targetCourseId);
    if (!targetCourse) {
      return res.status(404).json({
        success: false,
        message: 'Target course not found'
      });
    }

    // Recursively copy folder and contents
    const copiedFolder = await copyFolderRecursive(sourceFolder, targetCourseId, targetParentId, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Folder imported successfully',
      data: copiedFolder
    });
  } catch (error) {
    console.error('Import folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import folder',
      error: error.message
    });
  }
};

/**
 * Get folder breadcrumb path
 * @route GET /api/folders/:id/breadcrumb
 * @access Public
 */
export const getFolderBreadcrumb = async (req, res) => {
  try {
    const { id } = req.params;

    const folder = await Folder.findById(id);
    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    const breadcrumb = [];
    let currentFolder = folder;

    while (currentFolder) {
      breadcrumb.unshift({
        _id: currentFolder._id,
        name: currentFolder.name
      });
      
      if (currentFolder.parent) {
        currentFolder = await Folder.findById(currentFolder.parent);
      } else {
        currentFolder = null;
      }
    }

    res.status(200).json({
      success: true,
      data: breadcrumb
    });
  } catch (error) {
    console.error('Get breadcrumb error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch breadcrumb',
      error: error.message
    });
  }
};

// Helper functions

async function checkIsDescendant(folderId, potentialDescendantId) {
  let current = await Folder.findById(potentialDescendantId);
  while (current && current.parent) {
    if (current.parent.toString() === folderId.toString()) {
      return true;
    }
    current = await Folder.findById(current.parent);
  }
  return false;
}

async function getAllDescendants(folderId) {
  const descendants = [];
  const children = await Folder.find({ parent: folderId });
  
  for (const child of children) {
    descendants.push(child);
    const childDescendants = await getAllDescendants(child._id);
    descendants.push(...childDescendants);
  }
  
  return descendants;
}

async function updateDescendantPaths(folder) {
  const children = await Folder.find({ parent: folder._id });
  
  for (const child of children) {
    child.path = folder.path ? `${folder.path}/${child.name}` : child.name;
    child.depth = folder.depth + 1;
    await child.save();
    await updateDescendantPaths(child);
  }
}

async function copyFolderRecursive(sourceFolder, targetCourseId, targetParentId, userId) {
  // Create new folder
  const newFolder = await Folder.create({
    name: sourceFolder.name,
    description: sourceFolder.description,
    course: targetCourseId,
    parent: targetParentId || null,
    contentType: sourceFolder.contentType,
    order: sourceFolder.order,
    color: sourceFolder.color,
    icon: sourceFolder.icon,
    createdBy: userId
  });

  // Copy notes (reference URLs, don't re-upload files)
  const notes = await Note.find({ folder: sourceFolder._id });
  for (const note of notes) {
    await Note.create({
      title: note.title,
      description: note.description,
      course: targetCourseId,
      folder: newFolder._id,
      pdfUrl: note.pdfUrl, // Reference same file
      pdfPath: note.pdfPath,
      thumbnail: note.thumbnail,
      fileSize: note.fileSize,
      pageCount: note.pageCount,
      subject: note.subject,
      category: note.category,
      isFree: note.isFree,
      order: note.order
    });
  }

  // Copy videos (reference same URLs)
  const videos = await Video.find({ folder: sourceFolder._id });
  for (const video of videos) {
    await Video.create({
      title: video.title,
      description: video.description,
      videoSource: video.videoSource,
      videoUrl: video.videoUrl,
      videoPath: video.videoPath,
      thumbnail: video.thumbnail,
      duration: video.duration,
      course: targetCourseId,
      folder: newFolder._id,
      order: video.order,
      isFree: video.isFree
    });
  }

  // Copy tests (duplicate questions)
  const tests = await Test.find({ folder: sourceFolder._id });
  for (const test of tests) {
    await Test.create({
      title: test.title,
      description: test.description,
      category: test.category,
      categoryName: test.categoryName,
      course: targetCourseId,
      folder: newFolder._id,
      questions: test.questions,
      duration: test.duration,
      totalMarks: test.totalMarks,
      passingMarks: test.passingMarks,
      price: test.price,
      isFree: test.isFree,
      instructions: test.instructions,
      isActive: test.isActive
    });
  }

  // Recursively copy child folders
  const childFolders = await Folder.find({ parent: sourceFolder._id });
  for (const childFolder of childFolders) {
    await copyFolderRecursive(childFolder, targetCourseId, newFolder._id, userId);
  }

  return newFolder;
}

export default {
  createFolder,
  getCourseFolders,
  getFolderTree,
  getFolder,
  updateFolder,
  deleteFolder,
  moveFolder,
  importFolder,
  getFolderBreadcrumb
};
