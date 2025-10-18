import React from 'react';
import { motion } from 'framer-motion';
import { ClimateData, TemperatureUnit } from '../types/Weather';
import ClimateItem from './ClimateItem';
import './ClimateForecast.css';

interface ClimateForecastProps {
  climateData: ClimateData[];
  temperatureUnit: TemperatureUnit;
}

const ClimateForecast: React.FC<ClimateForecastProps> = ({ climateData, temperatureUnit }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  return (
    <motion.div 
      className="climate-forecast"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        Monthly Climate Forecast
      </motion.h2>
      <motion.div 
        className="climate-container"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {climateData.map((climate, index) => (
          <ClimateItem 
            key={index} 
            climate={climate} 
            temperatureUnit={temperatureUnit}
            index={index}
          />
        ))}
      </motion.div>
    </motion.div>
  );
};

export default ClimateForecast; 