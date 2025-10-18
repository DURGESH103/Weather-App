import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { WeatherData } from '../types/Weather';

interface SunriseSunsetProps {
  weatherData: WeatherData;
  timeOfDay: string;
}

const SunriseSunset: React.FC<SunriseSunsetProps> = ({ weatherData, timeOfDay }) => {
  const [sunPosition, setSunPosition] = useState(0);
  const [currentTimePercent, setCurrentTimePercent] = useState(0);
  
  const { sunrise, sunset } = weatherData;
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };
  
  // Calculate current time position between sunrise and sunset
  useEffect(() => {
    if (!sunrise || !sunset) return;
    
    const calculateSunPosition = () => {
      const now = Math.floor(Date.now() / 1000);
      const dayDuration = sunset - sunrise;
      
      if (now < sunrise) {
        // Before sunrise
        setSunPosition(0);
        setCurrentTimePercent(0);
      } else if (now > sunset) {
        // After sunset
        setSunPosition(100);
        setCurrentTimePercent(100);
      } else {
        // Between sunrise and sunset
        const elapsed = now - sunrise;
        const percent = (elapsed / dayDuration) * 100;
        setSunPosition(percent);
        setCurrentTimePercent(percent);
      }
    };
    
    calculateSunPosition();
    const interval = setInterval(calculateSunPosition, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, [sunrise, sunset]);
  
  const getSunriseSunsetBackground = () => {
    switch(timeOfDay) {
      case 'morning':
        return 'linear-gradient(to top, #ff9966, #ff5e62)';
      case 'day':
        return 'linear-gradient(to top, #4facfe, #00f2fe)';
      case 'evening':
        return 'linear-gradient(to top, #f83600, #fe8c00)';
      case 'night':
        return 'linear-gradient(to top, #141e30, #243b55)';
      default:
        return 'linear-gradient(to top, #4facfe, #00f2fe)';
    }
  };
  
  if (!sunrise || !sunset) {
    return null;
  }
  
  return (
    <motion.div 
      className="sunrise-sunset"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ 
        background: getSunriseSunsetBackground(),
      }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}
      >
        <motion.span
          animate={{ 
            rotate: [0, 180],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          {timeOfDay === 'night' ? '🌙' : '☀️'}
        </motion.span> Sunrise & Sunset
      </motion.h2>
      
      <motion.div 
        className="sun-path-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="sun-path">
          <div className="horizon-line">
            <div className="time-marker sunrise-marker">
              <span className="marker-label" style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}>
                Sunrise
              </span>
              <span className="marker-time" style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}>
                {formatTime(sunrise)}
              </span>
            </div>
            <div className="time-marker sunset-marker">
              <span className="marker-label" style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}>
                Sunset
              </span>
              <span className="marker-time" style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}>
                {formatTime(sunset)}
              </span>
            </div>
          </div>
          
          <motion.div 
            className="sun-position"
            initial={{ left: 0, bottom: 0 }}
            animate={{ 
              left: `${sunPosition}%`,
              bottom: `${Math.sin(Math.PI * sunPosition / 100) * 80}px`
            }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <motion.div 
              className="sun-indicator"
              animate={{ 
                rotate: 360,
                boxShadow: timeOfDay === 'night' 
                  ? ['0 0 20px rgba(255, 255, 255, 0.4)', '0 0 30px rgba(255, 255, 255, 0.6)', '0 0 20px rgba(255, 255, 255, 0.4)']
                  : ['0 0 20px rgba(255, 215, 0, 0.6)', '0 0 30px rgba(255, 165, 0, 0.8)', '0 0 20px rgba(255, 215, 0, 0.6)']
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              style={{ backgroundColor: timeOfDay === 'night' ? '#ffffff' : '#ffcc00' }}
            >
              {timeOfDay === 'night' ? '🌙' : '☀️'}
            </motion.div>
          </motion.div>
          
          <div className="day-progress-bar">
            <motion.div 
              className="progress-fill"
              initial={{ width: '0%' }}
              animate={{ width: `${currentTimePercent}%` }}
              transition={{ duration: 1 }}
              style={{ 
                background: timeOfDay === 'night' 
                  ? 'linear-gradient(to right, #4a6fa1, #63a1ff)' 
                  : 'linear-gradient(to right, #ffcc00, #ffaa00)' 
              }}
            />
            <div 
              className="current-time-indicator"
              style={{ left: `${currentTimePercent}%` }}
            >
              <span className="current-time-label" style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}>
                Now
              </span>
            </div>
          </div>
        </div>
      </motion.div>
      
      <motion.div 
        className="day-length-info"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
      >
        <motion.p
          whileHover={{ scale: 1.05 }}
          style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}
        >
          <strong>Day Length:</strong> {formatDayLength(sunset - sunrise)}
        </motion.p>
        <motion.p 
          whileHover={{ scale: 1.05 }}
          style={{ color: timeOfDay === 'night' ? '#ffffff' : '#000000' }}
        >
          <strong>Remaining:</strong> {formatRemainingDaylight(sunset)}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

// Helper function to format day length
const formatDayLength = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

// Helper function to calculate and format remaining daylight
const formatRemainingDaylight = (sunset: number) => {
  const now = Math.floor(Date.now() / 1000);
  if (now >= sunset) {
    return 'No daylight remaining today';
  }
  
  const remaining = sunset - now;
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  } else {
    return `${minutes}m remaining`;
  }
};

export default SunriseSunset; 