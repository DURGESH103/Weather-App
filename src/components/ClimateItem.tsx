import React from 'react';
import { motion } from 'framer-motion';
import { ClimateData, TemperatureUnit } from '../types/Weather';
import './ClimateItem.css';

interface ClimateItemProps {
  climate: ClimateData;
  temperatureUnit: TemperatureUnit;
  index: number;
}

const ClimateItem: React.FC<ClimateItemProps> = ({ climate, temperatureUnit, index }) => {
  const { month, temperature, precipitation } = climate;

  return (
    <motion.div 
      className="climate-item"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay: index * 0.1,
        ease: "easeOut"
      }}
      whileHover={{ 
        scale: 1.05,
        boxShadow: "0px 10px 20px rgba(0,0,0,0.1)"
      }}
    >
      <motion.div 
        className="climate-date"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, delay: index * 0.1 + 0.2 }}
      >
        {month}
      </motion.div>
      
      <motion.div 
        className="climate-temp"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: index * 0.1 + 0.3 }}
      >
        <div className="temp-row">
          <motion.span 
            className="avg-temp"
            whileHover={{ scale: 1.1, color: "#ff9500" }}
          >
            {temperature.avg}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
          </motion.span>
          <span className="temp-label">Avg</span>
        </div>
        <motion.div 
          className="temp-range"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.5, delay: index * 0.1 + 0.4 }}
        >
          <motion.span 
            className="max-temp"
            whileHover={{ color: "#ff5722" }}
          >
            {temperature.max}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
          </motion.span>
          <span className="temp-separator">/</span>
          <motion.span 
            className="min-temp"
            whileHover={{ color: "#03a9f4" }}
          >
            {temperature.min}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
          </motion.span>
        </motion.div>
      </motion.div>
      
      <motion.div 
        className="climate-details"
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        transition={{ duration: 0.5, delay: index * 0.1 + 0.5 }}
      >
        <motion.div 
          className="detail"
          whileHover={{ 
            backgroundColor: "rgba(0,0,0,0.05)", 
            borderRadius: "4px" 
          }}
        >
          <span className="detail-label">Precip:</span>
          <motion.span 
            className="detail-value"
            initial={{ width: 0 }}
            animate={{ width: "auto" }}
            transition={{ duration: 0.5 }}
          >
            {precipitation} mm
          </motion.span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default ClimateItem; 