import { uploadToFirebase, deleteFromFirebase } from "../utils/firebaseStorage.js";

// Get all uploads
export const getAllUploads = async (req, res) => {
  try {
    // For now, return empty array - you can implement database storage for tracking uploads
    res.status(200).json({
      success: true,
      data: []
    });
  } catch (error) {
    console.error('Get uploads error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch uploads',
      error: error.message
    });
  }
};

/**
 * Upload thumbnail to Firebase Storage
 * @route POST /api/upload/thumbnail
 * @access Protected (Admin only)
 */
export const uploadThumbnail = async (req, res) => {
  try {
    console.log('Upload thumbnail request received');
    console.log('File:', req.file);
    
    if (!req.file) {
      console.log('No file in request');
      return res.status(400).json({ 
        success: false,
        message: "No file uploaded" 
      });
    }

    console.log('Uploading to Firebase...');
    // Upload to Firebase Storage
    const result = await uploadToFirebase(req.file, 'thumbnails');
    console.log('Upload successful:', result);

    res.status(200).json({
      success: true,
      message: "Thumbnail uploaded successfully!",
      data: result
    });
  } catch (error) {
    console.error("Upload error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
    });
  }
};

/**
 * Upload video to Firebase Storage
 * @route POST /api/upload/video
 * @access Protected (Admin only)
 */
export const uploadVideo = async (req, res) => {
  try {
    console.log('Upload video request received');
    console.log('File:', req.file);
    
    if (!req.file) {
      console.log('No file in request');
      return res.status(400).json({ 
        success: false,
        message: "No file uploaded" 
      });
    }

    console.log('Uploading to Firebase...');
    // Upload to Firebase Storage
    const result = await uploadToFirebase(req.file, 'videos');
    console.log('Upload successful:', result);

    res.status(200).json({
      success: true,
      message: "Video uploaded successfully!",
      data: result
    });
  } catch (error) {
    console.error("Upload error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
    });
  }
};

/**
 * Upload PDF/document to Firebase Storage
 * @route POST /api/upload/pdf
 * @access Protected (Admin only)
 */
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        message: "No file uploaded" 
      });
    }

    // Upload to Firebase Storage
    const result = await uploadToFirebase(req.file, 'documents');

    res.status(200).json({
      success: true,
      message: "Document uploaded successfully!",
      data: result
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
    });
  }
};

/**
 * Delete file from Firebase Storage
 * @route DELETE /api/upload/delete
 * @access Protected (Admin only)
 */
export const deleteFile = async (req, res) => {
  try {
    const { filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({ 
        success: false,
        message: "File path is required" 
      });
    }

    await deleteFromFirebase(filePath);

    res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({
      success: false,
      message: "Delete failed",
      error: error.message,
    });
  }
};
