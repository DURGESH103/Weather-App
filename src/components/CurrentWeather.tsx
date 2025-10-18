import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherData, TemperatureUnit } from '../types/Weather';

interface CurrentWeatherProps {
  weatherData: WeatherData;
  temperatureUnit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  timeOfDay?: string;
  onViewLocationDetails: () => void;
}

const CurrentWeather: React.FC<CurrentWeatherProps> = ({
  weatherData,
  temperatureUnit,
  onUnitChange,
  timeOfDay = 'day',
  onViewLocationDetails,
}) => {
  const {
    city,
    country,
    date,
    temperature,
    description,
    icon,
    feels_like,
    humidity,
    wind,
    pressure,
    lat,
    lon
  } = weatherData;

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Add current time display
  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleUnitToggle = () => {
    onUnitChange(temperatureUnit === 'celsius' ? 'fahrenheit' : 'celsius');
  };

  // Get time of day icon based on the current time period
  const getTimeOfDayIcon = () => {
    switch(timeOfDay) {
      case 'morning':
        return '🌅'; // Sunrise
      case 'day':
        return '☀️'; // Sun
      case 'evening':
        return '🌇'; // Sunset
      case 'night':
        return '🌙'; // Moon
      default:
        return '⏱️'; // Clock as fallback
    }
  };

  return (
    <motion.div 
      className="current-weather"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.div 
        className="weather-header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.h2
          initial={{ x: -20 }}
          animate={{ x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {city}, {country}
        </motion.h2>
        <motion.p 
          className="date"
          initial={{ x: -20 }}
          animate={{ x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {formattedDate} {currentTime} 
          <motion.span 
            className="time-icon"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          >
            {getTimeOfDayIcon()}
          </motion.span>
        </motion.p>
        <motion.button 
          className="location-pin-button" 
          onClick={onViewLocationDetails}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.span 
            className="pin-icon"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            📍
          </motion.span>
          <span className="pin-text">View Location Details</span>
        </motion.button>
      </motion.div>

      <motion.div 
        className="weather-main"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="temperature-container">
          <AnimatePresence mode="wait">
            <motion.div 
              key={temperature}
              className="temperature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <span className="temperature-value">{temperature}</span>
              <span className="temperature-unit">°{temperatureUnit === 'celsius' ? 'C' : 'F'}</span>
            </motion.div>
          </AnimatePresence>
          <motion.button 
            onClick={handleUnitToggle} 
            className="unit-toggle"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Switch to {temperatureUnit === 'celsius' ? '°F' : '°C'}
          </motion.button>
        </div>

        <motion.div 
          className="weather-icon-container"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 15 }}
        >
          <motion.img
            src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
            alt={description}
            className="weather-icon"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.p 
            className="weather-description"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            {description}
          </motion.p>
        </motion.div>
      </motion.div>

      <motion.div 
        className="weather-details"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        {[
          { label: "Feels Like", value: `${feels_like}°${temperatureUnit === 'celsius' ? 'C' : 'F'}` },
          { label: "Humidity", value: `${humidity}%` },
          { label: "Wind Speed", value: `${wind} m/s` },
          { label: "Pressure", value: `${pressure} hPa` }
        ].map((detail, index) => (
          <motion.div 
            key={detail.label}
            className="detail-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 + (index * 0.1), duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            <span className="detail-label">{detail.label}</span>
            <span className="detail-value">{detail.value}</span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default CurrentWeather; 