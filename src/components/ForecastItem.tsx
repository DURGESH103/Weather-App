import React from 'react';
import { motion } from 'framer-motion';
import { ForecastData, TemperatureUnit } from '../types/Weather';

interface ForecastItemProps {
  forecast: ForecastData;
  temperatureUnit: TemperatureUnit;
  index: number;
}

const ForecastItem: React.FC<ForecastItemProps> = ({ forecast, temperatureUnit, index }) => {
  const { date, temperature, description, icon } = forecast;

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.div 
      className="forecast-item"
      variants={itemVariants}
      whileHover={{ 
        scale: 1.05,
        boxShadow: "0px 5px 15px rgba(0,0,0,0.1)"
      }}
      transition={{ duration: 0.2 }}
    >
      <motion.div 
        className="forecast-date"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.2 }}
      >
        {formattedDate}
      </motion.div>
      <motion.img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={description}
        className="forecast-icon"
        animate={{ 
          rotate: [0, 5, -5, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.2
        }}
      />
      <motion.div 
        className="forecast-temp"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 + 0.3 }}
      >
        <motion.span 
          className="max-temp"
          whileHover={{ scale: 1.1 }}
        >
          {temperature.max}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
        </motion.span>
        <motion.span 
          className="min-temp"
          whileHover={{ scale: 1.1 }}
        >
          {temperature.min}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
        </motion.span>
      </motion.div>
      <motion.div 
        className="forecast-desc"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.4 }}
      >
        {description}
      </motion.div>
    </motion.div>
  );
};

export default ForecastItem; 