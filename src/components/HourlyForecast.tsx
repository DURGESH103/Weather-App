import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HourlyForecastData, TemperatureUnit } from '../types/Weather';

interface HourlyForecastProps {
  hourlyData: HourlyForecastData[];
  temperatureUnit: TemperatureUnit;
}

const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourlyData, temperatureUnit }) => {
  const [visibleItems, setVisibleItems] = useState(6);
  
  if (!hourlyData || hourlyData.length === 0) {
    return null;
  }
  
  const formatHourTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      hour12: true,
    });
  };
  
  const isCurrentHour = (timestamp: number) => {
    const now = new Date();
    const forecastDate = new Date(timestamp * 1000);
    return now.getHours() === forecastDate.getHours() && 
           now.getDate() === forecastDate.getDate() && 
           now.getMonth() === forecastDate.getMonth();
  };
  
  return (
    <motion.div 
      className="hourly-forecast"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <motion.span
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          🕒
        </motion.span> Hourly Forecast
      </motion.h2>
      
      <motion.div 
        className="hourly-items-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div className="hourly-scroll">
          {hourlyData.slice(0, visibleItems).map((hour, index) => (
            <motion.div 
              key={hour.time}
              className={`hourly-item ${isCurrentHour(hour.time) ? 'current-hour' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0px 5px 15px rgba(0,0,0,0.1)"
              }}
            >
              <motion.div 
                className="hour-time"
                animate={isCurrentHour(hour.time) ? { 
                  color: ["#4a6fa1", "#63a1ff", "#4a6fa1"],
                  fontWeight: 700
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {formatHourTime(hour.time)}
              </motion.div>
              
              <motion.img
                src={`https://openweathermap.org/img/wn/${hour.icon}@2x.png`}
                alt={hour.description}
                className="hourly-icon"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ 
                  duration: 6, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  delay: index * 0.2 
                }}
              />
              
              <motion.div 
                className="hourly-temp"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05, type: "spring" }}
              >
                {hour.temperature}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
              </motion.div>
              
              <div className="hourly-details">
                <motion.div 
                  className="hourly-detail"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                >
                  <span className="detail-icon">💧</span>
                  <span className="detail-value">{hour.precipitation_probability}%</span>
                </motion.div>
                
                <motion.div 
                  className="hourly-detail"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                >
                  <span className="detail-icon">💨</span>
                  <span className="detail-value">{hour.wind} m/s</span>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {hourlyData.length > visibleItems && (
          <motion.button 
            className="show-more-button"
            onClick={() => setVisibleItems(prev => Math.min(prev + 6, hourlyData.length))}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.3 }}
          >
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Show More Hours
            </motion.span>
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default HourlyForecast; 