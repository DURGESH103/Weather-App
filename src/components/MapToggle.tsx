import React from 'react';
import { motion } from 'framer-motion';

interface MapToggleProps {
  isVisible: boolean;
  onToggle: () => void;
}

export const MapToggle: React.FC<MapToggleProps> = ({ isVisible, onToggle }) => {
  return (
    <motion.div 
      className="map-toggle"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.button 
        className="map-toggle-button" 
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ backgroundColor: isVisible ? "#4a6fa1" : "#5a88c7" }}
        animate={{ backgroundColor: isVisible ? "#4a6fa1" : "#5a88c7" }}
        transition={{ duration: 0.3 }}
      >
        <motion.span 
          className="map-icon"
          animate={{ rotate: isVisible ? [0, -10, 10, 0] : [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
        >
          🗺️
        </motion.span>
        <motion.span
          initial={{ x: -5, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {isVisible ? 'Hide Weather Map' : 'Show Weather Map'}
        </motion.span>
      </motion.button>
    </motion.div>
  );
}; 