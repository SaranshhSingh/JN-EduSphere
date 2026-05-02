import multer from "multer";

// � Multer configuration - use memory storage for Firebase upload
const storage = multer.memoryStorage();

// File filter for images (thumbnails)
const imageFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid image type. Only JPEG, JPG, PNG, and WEBP are allowed."), false);
  }
};

// File filter for videos
const videoFilter = (req, file, cb) => {
  const allowedTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid video type. Only MP4, WEBM, OGG, and MOV are allowed."), false);
  }
};

// File filter for PDFs and documents
const pdfFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ];
  
  // Also check file extension as fallback
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
  const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
  
  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX files are allowed."), false);
  }
};

// Export multer upload middleware for images (thumbnails)
export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for images
  },
}).single("thumbnail");

// For video uploads
export const uploadVideo = multer({
  storage,
  fileFilter: videoFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit for videos
  },
}).single("video");

// For PDF uploads
export const uploadPDF = multer({
  storage,
  fileFilter: pdfFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for PDFs
  },
}).single("pdf");

// For multiple file uploads (flexible)
export const uploadFiles = multer({ storage }).fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "video", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]);

export default { uploadImage, uploadVideo, uploadPDF, uploadFiles };
