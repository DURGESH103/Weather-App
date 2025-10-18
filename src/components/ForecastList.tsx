import React from 'react';
import { motion } from 'framer-motion';
import { ForecastData, TemperatureUnit } from '../types/Weather';
import ForecastItem from './ForecastItem';

interface ForecastListProps {
  forecastData: ForecastData[];
  temperatureUnit: TemperatureUnit;
}

const ForecastList: React.FC<ForecastListProps> = ({ forecastData, temperatureUnit }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <motion.div 
      className="forecast-list"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        5-Day Forecast
      </motion.h2>
      <motion.div 
        className="forecast-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {forecastData.map((forecast, index) => (
          <ForecastItem 
            key={index} 
            forecast={forecast} 
            temperatureUnit={temperatureUnit}
            index={index}
          />
        ))}
      </motion.div>
    </motion.div>
  );
};

export default ForecastList; 