import { google } from 'googleapis';
import Settings from '../models/Settings.js';

/**
 * Get YouTube API client with API key from settings
 */
async function getYouTubeClient() {
  const settings = await Settings.findById('app_settings');
  const apiKey = settings?.youtubeApiKey || process.env.YOUTUBE_API_KEY;
  
  if (!apiKey) {
    throw new Error('YouTube API key not configured');
  }

  return google.youtube({
    version: 'v3',
    auth: apiKey
  });
}

/**
 * Fetch channel's recent live streams (completed)
 * @param {String} channelId - YouTube channel ID
 * @param {Number} maxResults - Max number of results (default: 10)
 */
export async function fetchCompletedLiveStreams(channelId, maxResults = 10) {
  try {
    const youtube = await getYouTubeClient();
    
    // Search for completed broadcasts from the channel
    const response = await youtube.search.list({
      part: 'snippet',
      channelId: channelId,
      type: 'video',
      eventType: 'completed', // Only completed live streams
      maxResults: maxResults,
      order: 'date'
    });

    const videos = response.data.items || [];
    
    // Get detailed video information
    if (videos.length === 0) {
      return [];
    }

    const videoIds = videos.map(v => v.id.videoId).join(',');
    const detailsResponse = await youtube.videos.list({
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: videoIds
    });

    return detailsResponse.data.items || [];
  } catch (error) {
    console.error('Error fetching YouTube live streams:', error);
    throw error;
  }
}

/**
 * Fetch upcoming/scheduled live streams
 * @param {String} channelId - YouTube channel ID
 * @param {Number} maxResults - Max number of results (default: 10)
 */
export async function fetchUpcomingLiveStreams(channelId, maxResults = 10) {
  try {
    const youtube = await getYouTubeClient();
    
    const response = await youtube.search.list({
      part: 'snippet',
      channelId: channelId,
      type: 'video',
      eventType: 'upcoming',
      maxResults: maxResults,
      order: 'date'
    });

    const videos = response.data.items || [];
    
    if (videos.length === 0) {
      return [];
    }

    const videoIds = videos.map(v => v.id.videoId).join(',');
    const detailsResponse = await youtube.videos.list({
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: videoIds
    });

    return detailsResponse.data.items || [];
  } catch (error) {
    console.error('Error fetching upcoming YouTube live streams:', error);
    throw error;
  }
}

/**
 * Fetch currently live streams
 * @param {String} channelId - YouTube channel ID
 */
export async function fetchCurrentLiveStreams(channelId) {
  try {
    const youtube = await getYouTubeClient();
    
    const response = await youtube.search.list({
      part: 'snippet',
      channelId: channelId,
      type: 'video',
      eventType: 'live',
      maxResults: 5
    });

    const videos = response.data.items || [];
    
    if (videos.length === 0) {
      return [];
    }

    const videoIds = videos.map(v => v.id.videoId).join(',');
    const detailsResponse = await youtube.videos.list({
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: videoIds
    });

    return detailsResponse.data.items || [];
  } catch (error) {
    console.error('Error fetching current YouTube live streams:', error);
    throw error;
  }
}

/**
 * Get video details by video ID
 * @param {String} videoId - YouTube video ID
 */
export async function getVideoDetails(videoId) {
  try {
    const youtube = await getYouTubeClient();
    
    const response = await youtube.videos.list({
      part: 'snippet,contentDetails,liveStreamingDetails,statistics',
      id: videoId
    });

    if (!response.data.items || response.data.items.length === 0) {
      throw new Error('Video not found');
    }

    return response.data.items[0];
  } catch (error) {
    console.error('Error fetching video details:', error);
    throw error;
  }
}

/**
 * Parse YouTube duration to minutes
 * @param {String} duration - ISO 8601 duration (e.g., 'PT1H30M45S')
 */
export function parseDuration(duration) {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || 0);
  const minutes = parseInt(match[2] || 0);
  const seconds = parseInt(match[3] || 0);
  
  return hours * 60 + minutes + Math.ceil(seconds / 60);
}

export default {
  fetchCompletedLiveStreams,
  fetchUpcomingLiveStreams,
  fetchCurrentLiveStreams,
  getVideoDetails,
  parseDuration
};
