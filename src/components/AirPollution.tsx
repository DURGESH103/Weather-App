import React from 'react';
import { motion } from 'framer-motion';
import { AirPollutionData } from '../types/Weather';

interface AirPollutionProps {
  pollutionData: AirPollutionData[];
}

const getAQILevel = (aqi: number): string => {
  switch(aqi) {
    case 1: return 'Good';
    case 2: return 'Fair';
    case 3: return 'Moderate';
    case 4: return 'Poor';
    case 5: return 'Very Poor';
    default: return 'Unknown';
  }
};

const getAQIColor = (aqi: number): string => {
  switch(aqi) {
    case 1: return '#4caf50'; // Green
    case 2: return '#8bc34a'; // Light Green
    case 3: return '#ffeb3b'; // Yellow
    case 4: return '#ff9800'; // Orange
    case 5: return '#f44336'; // Red
    default: return '#9e9e9e'; // Grey
  }
};

const AirPollution: React.FC<AirPollutionProps> = ({ pollutionData }) => {
  // Get current pollution data (first item in array)
  const currentPollution = pollutionData[0];
  
  if (!currentPollution) {
    return null;
  }
  
  const { aqi, components } = currentPollution;
  const aqiLevel = getAQILevel(aqi);
  const aqiColor = getAQIColor(aqi);

  const componentsList = [
    { name: 'CO', value: components.co },
    { name: 'NO₂', value: components.no2 },
    { name: 'O₃', value: components.o3 },
    { name: 'SO₂', value: components.so2 },
    { name: 'PM2.5', value: components.pm2_5 },
    { name: 'PM10', value: components.pm10 }
  ];
  
  return (
    <motion.div 
      className="air-pollution"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        Air Quality
      </motion.h2>
      <motion.div 
        className="aqi-main"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <motion.div 
          className="aqi-indicator" 
          style={{ backgroundColor: aqiColor }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 0.4
          }}
          whileHover={{ scale: 1.1 }}
        >
          <motion.span 
            className="aqi-value"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {aqi}
          </motion.span>
          <motion.span 
            className="aqi-level"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            {aqiLevel}
          </motion.span>
        </motion.div>
      </motion.div>
      
      <motion.div 
        className="components-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        {componentsList.map((component, index) => (
          <motion.div 
            key={component.name}
            className="component-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 + index * 0.1 }}
            whileHover={{ 
              scale: 1.05,
              boxShadow: "0px 5px 15px rgba(0,0,0,0.1)"
            }}
          >
            <motion.span 
              className="component-name"
              whileHover={{ scale: 1.1 }}
            >
              {component.name}
            </motion.span>
            <motion.span 
              className="component-value"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              {component.value}
            </motion.span>
            <span className="component-unit">μg/m³</span>
          </motion.div>
        ))}
      </motion.div>
      
      <motion.div 
        className="air-quality-info"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <strong>AQI Level Explanation:</strong>
        </motion.p>
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {[
            { color: '#4caf50', level: '1: Good' },
            { color: '#8bc34a', level: '2: Fair' },
            { color: '#ffeb3b', level: '3: Moderate' },
            { color: '#ff9800', level: '4: Poor' },
            { color: '#f44336', level: '5: Very Poor' }
          ].map((item, index) => (
            <motion.li
              key={item.level}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1 + index * 0.1 }}
              whileHover={{ x: 5 }}
            >
              <motion.span 
                className="aqi-dot" 
                style={{ backgroundColor: item.color }}
                whileHover={{ scale: 1.2 }}
              />
              {item.level}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </motion.div>
  );
};

export default AirPollution; 