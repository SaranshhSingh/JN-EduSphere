import { useState, useRef, useEffect } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
  SkipForward, SkipBack, X, Settings 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoPlayer = ({ video, onClose }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const progressBarRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [buffered, setBuffered] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  
  const controlsTimeoutRef = useRef(null);
  const lastTapRef = useRef({ left: 0, right: 0 });

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleTimeUpdate = () => setCurrentTime(videoElement.currentTime);
    const handleDurationChange = () => setDuration(videoElement.duration);
    const handleProgress = () => {
      if (videoElement.buffered.length > 0) {
        const bufferedEnd = videoElement.buffered.end(videoElement.buffered.length - 1);
        setBuffered((bufferedEnd / videoElement.duration) * 100);
      }
    };

    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    videoElement.addEventListener('durationchange', handleDurationChange);
    videoElement.addEventListener('progress', handleProgress);

    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      videoElement.removeEventListener('durationchange', handleDurationChange);
      videoElement.removeEventListener('progress', handleProgress);
    };
  }, []);

  useEffect(() => {
    if (showControls) {
      clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    }
    return () => clearTimeout(controlsTimeoutRef.current);
  }, [showControls, isPlaying]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e) => {
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const newTime = pos * duration;
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skip = (seconds) => {
    if (videoRef.current) {
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      
      // Show skip indicator
      showSkipIndicator(seconds > 0 ? 'right' : 'left', Math.abs(seconds));
    }
  };

  const showSkipIndicator = (direction, seconds) => {
    const indicator = document.getElementById(`skip-${direction}`);
    if (indicator) {
      indicator.classList.add('skip-active');
      setTimeout(() => indicator.classList.remove('skip-active'), 500);
    }
  };

  const handleDoubleTap = (e, side) => {
    const now = Date.now();
    const lastTap = lastTapRef.current[side];
    
    if (now - lastTap < 300) {
      skip(side === 'left' ? -10 : 10);
    }
    
    lastTapRef.current[side] = now;
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const changePlaybackRate = (rate) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowSettings(false);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getVideoUrl = () => {
    if (!video) return '';
    if (video.videoSource === 'youtube') {
      return `https://www.youtube.com/embed/${video.videoUrl}?autoplay=1&rel=0`;
    }
    return video.videoUrl;
  };

  if (!video) return null;

  // If YouTube video, use iframe with enhanced player
  if (video.videoSource === 'youtube') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
        onClick={onClose}
      >
        <div 
          className="relative w-full h-full max-w-7xl mx-auto p-4 md:p-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-50 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full transition-all backdrop-blur-sm"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Video Title */}
          <div className="mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">{video.title}</h2>
            <p className="text-gray-400 text-sm">{video.description}</p>
          </div>

          {/* YouTube Iframe */}
          <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            <iframe
              src={getVideoUrl()}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      </motion.div>
    );
  }

  // Custom video player for uploaded videos
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      <div
        ref={containerRef}
        className="relative w-full h-full"
        onMouseMove={() => setShowControls(true)}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          src={getVideoUrl()}
          className="w-full h-full object-contain"
          onClick={togglePlayPause}
        />

        {/* Double Tap Areas */}
        <div className="absolute inset-0 flex pointer-events-auto">
          <div
            className="flex-1 relative"
            onClick={(e) => handleDoubleTap(e, 'left')}
          >
            <div
              id="skip-left"
              className="absolute inset-0 flex items-center justify-center skip-indicator"
            >
              <div className="bg-black/50 backdrop-blur-sm rounded-full p-6">
                <SkipBack className="w-12 h-12 text-white" />
                <span className="text-white text-sm mt-2">10s</span>
              </div>
            </div>
          </div>
          <div
            className="flex-1 relative"
            onClick={(e) => handleDoubleTap(e, 'right')}
          >
            <div
              id="skip-right"
              className="absolute inset-0 flex items-center justify-center skip-indicator"
            >
              <div className="bg-black/50 backdrop-blur-sm rounded-full p-6">
                <SkipForward className="w-12 h-12 text-white" />
                <span className="text-white text-sm mt-2">10s</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Play Button (when paused) */}
        <AnimatePresence>
          {!isPlaying && (
            <motion.button
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              onClick={togglePlayPause}
              className="absolute inset-0 m-auto w-20 h-20 flex items-center justify-center bg-blue-500/80 backdrop-blur-sm rounded-full hover:bg-blue-500 transition-all pointer-events-auto"
            >
              <Play className="w-10 h-10 text-white ml-1" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Controls Overlay */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50 pointer-events-none"
            >
              {/* Top Bar */}
              <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between pointer-events-auto">
                <div>
                  <h3 className="text-white font-semibold text-lg">{video.title}</h3>
                  <p className="text-gray-300 text-sm">{video.description}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-all backdrop-blur-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Bottom Controls */}
              <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-auto">
                {/* Progress Bar */}
                <div className="mb-4">
                  <div
                    ref={progressBarRef}
                    onClick={handleSeek}
                    className="relative h-2 bg-gray-700 rounded-full cursor-pointer group"
                  >
                    {/* Buffered */}
                    <div
                      className="absolute h-full bg-gray-500 rounded-full"
                      style={{ width: `${buffered}%` }}
                    />
                    {/* Progress */}
                    <div
                      className="absolute h-full bg-blue-500 rounded-full"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                    {/* Thumb */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ left: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-300 mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Play/Pause */}
                    <button
                      onClick={togglePlayPause}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6 text-white" />
                      ) : (
                        <Play className="w-6 h-6 text-white" />
                      )}
                    </button>

                    {/* Skip Back */}
                    <button
                      onClick={() => skip(-10)}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                      <SkipBack className="w-5 h-5 text-white" />
                    </button>

                    {/* Skip Forward */}
                    <button
                      onClick={() => skip(10)}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                      <SkipForward className="w-5 h-5 text-white" />
                    </button>

                    {/* Volume */}
                    <div className="flex items-center gap-2 group">
                      <button
                        onClick={toggleMute}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="w-5 h-5 text-white" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-white" />
                        )}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-0 group-hover:w-20 transition-all duration-300 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Playback Speed */}
                    <div className="relative">
                      <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors flex items-center gap-1"
                      >
                        <Settings className="w-5 h-5 text-white" />
                        <span className="text-white text-sm">{playbackRate}x</span>
                      </button>
                      
                      <AnimatePresence>
                        {showSettings && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute bottom-full right-0 mb-2 bg-black/90 backdrop-blur-sm rounded-lg p-2 min-w-[120px]"
                          >
                            <div className="text-white text-xs mb-2 px-2 font-semibold">Speed</div>
                            {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                              <button
                                key={rate}
                                onClick={() => changePlaybackRate(rate)}
                                className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                                  playbackRate === rate
                                    ? 'bg-blue-500 text-white'
                                    : 'text-gray-300 hover:bg-white/10'
                                }`}
                              >
                                {rate}x
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Fullscreen */}
                    <button
                      onClick={toggleFullscreen}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                      {isFullscreen ? (
                        <Minimize className="w-5 h-5 text-white" />
                      ) : (
                        <Maximize className="w-5 h-5 text-white" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .skip-indicator {
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .skip-active {
          opacity: 1;
          animation: skipPulse 0.5s ease;
        }
        @keyframes skipPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </motion.div>
  );
};

export default VideoPlayer;
