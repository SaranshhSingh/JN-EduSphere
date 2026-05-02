import { bucket } from '../config/firebase.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

/**
 * Upload file to Firebase Storage
 * @param {Object} file - Multer file object
 * @param {String} folder - Folder name in Firebase Storage (e.g., 'thumbnails', 'videos', 'pdfs')
 * @returns {Promise<Object>} - { fileUrl, fileName, filePath }
 */
export const uploadToFirebase = async (file, folder = 'uploads') => {
  try {
    if (!file) {
      throw new Error('No file provided');
    }

    // Generate unique filename
    const fileName = `${folder}/${uuidv4()}${path.extname(file.originalname)}`;
    
    // Create file reference in Firebase Storage
    const fileUpload = bucket.file(fileName);

    // Create write stream
    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.mimetype,
        metadata: {
          firebaseStorageDownloadTokens: uuidv4(),
        }
      },
      resumable: false,
    });

    // Return promise for upload
    return new Promise((resolve, reject) => {
      stream.on('error', (error) => {
        reject(error);
      });

      stream.on('finish', async () => {
        // Make file publicly accessible
        await fileUpload.makePublic();

        // Get public URL
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

        resolve({
          fileUrl: publicUrl,
          fileName: file.originalname,
          filePath: fileName,
        });
      });

      // Write buffer to stream
      stream.end(file.buffer);
    });
  } catch (error) {
    console.error('Firebase upload error:', error);
    throw error;
  }
};

/**
 * Delete file from Firebase Storage
 * @param {String} filePath - File path in Firebase Storage
 * @returns {Promise<Boolean>}
 */
export const deleteFromFirebase = async (filePath) => {
  try {
    if (!filePath) {
      throw new Error('No file path provided');
    }

    const file = bucket.file(filePath);
    await file.delete();

    return true;
  } catch (error) {
    console.error('Firebase delete error:', error);
    throw error;
  }
};

/**
 * Get signed URL for private file access
 * @param {String} filePath - File path in Firebase Storage
 * @param {Number} expiresIn - Expiration time in milliseconds (default: 1 hour)
 * @returns {Promise<String>} - Signed URL
 */
export const getSignedUrl = async (filePath, expiresIn = 3600000) => {
  try {
    if (!filePath) {
      throw new Error('No file path provided');
    }

    const file = bucket.file(filePath);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + expiresIn,
    });

    return url;
  } catch (error) {
    console.error('Firebase signed URL error:', error);
    throw error;
  }
};

/**
 * Upload multiple files to Firebase Storage
 * @param {Array} files - Array of Multer file objects
 * @param {String} folder - Folder name in Firebase Storage
 * @returns {Promise<Array>} - Array of upload results
 */
export const uploadMultipleToFirebase = async (files, folder = 'uploads') => {
  try {
    if (!files || files.length === 0) {
      throw new Error('No files provided');
    }

    const uploadPromises = files.map(file => uploadToFirebase(file, folder));
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('Firebase multiple upload error:', error);
    throw error;
  }
};

export default {
  uploadToFirebase,
  deleteFromFirebase,
  getSignedUrl,
  uploadMultipleToFirebase,
};
