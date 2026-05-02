/**
 * Helper utilities for the EduSphere client
 */

/**
 * Extract YouTube video ID from various URL formats
 * @param {string} url - YouTube URL
 * @returns {string|null} - Video ID or null if not valid
 */
export const getYouTubeId = (url) => {
  if (!url) return null;
  
  let videoId = null;
  
  // Handle youtu.be short links
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0];
  }
  // Handle standard watch URLs
  else if (url.includes('watch?v=')) {
    videoId = url.split('watch?v=')[1]?.split(/[?&]/)[0];
  }
  // Handle embed URLs
  else if (url.includes('embed/')) {
    videoId = url.split('embed/')[1]?.split(/[?&]/)[0];
  }
  // Handle /v/ format
  else if (url.includes('/v/')) {
    videoId = url.split('/v/')[1]?.split(/[?&]/)[0];
  }
  
  // Return only if it's a valid 11-character YouTube ID
  return (videoId && videoId.length === 11) ? videoId : null;
};

/**
 * Get the best thumbnail URL for a video
 * Handles YouTube videos specially to avoid tracking parameters
 * @param {object} video - Video object with url/thumbnail/source properties
 * @returns {string|null} - Thumbnail URL or null
 */
export const getVideoThumbnail = (video) => {
  const isYoutube = video.source === 'youtube' || video.videoSource === 'youtube';
  const videoUrl = video.url || video.videoUrl || video.thumbnail;
  
  if (isYoutube && videoUrl) {
    // Always regenerate thumbnail URL with clean video ID
    // This avoids issues with ?si= tracking parameters
    const videoId = getYouTubeId(videoUrl);
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
  }
  
  // For non-YouTube videos, use stored thumbnail if it doesn't have tracking params
  if (video.thumbnail && !video.thumbnail.includes('?si=')) {
    return video.thumbnail;
  }
  
  return null;
};

/**
 * Format duration from seconds to readable string
 * @param {number} seconds - Duration in seconds
 * @returns {string} - Formatted duration (e.g., "1:05:30" or "45:00")
 */
export const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Format file size to readable string
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Format relative time (e.g., "2 hours ago")
 * @param {string|Date} date - Date to format
 * @returns {string} - Relative time string
 */
export const formatRelativeTime = (date) => {
  if (!date) return '';
  
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 7) {
    return formatDate(date);
  } else if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else {
    return 'Just now';
  }
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};
