import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherAlert } from '../types/Weather';

interface WeatherAlertsProps {
  alerts?: WeatherAlert[];
}

const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case 'Minor':
      return '#f9c74f'; // Yellow
    case 'Moderate':
      return '#f8961e'; // Orange
    case 'Severe':
      return '#f94144'; // Red
    case 'Extreme':
      return '#9d0208'; // Dark Red
    default:
      return '#90be6d'; // Green
  }
};

const formatTime = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const WeatherAlerts: React.FC<WeatherAlertsProps> = ({ alerts = [] }) => {
  const [expandedAlertIndex, setExpandedAlertIndex] = useState<number | null>(null);

  if (!alerts.length) {
    return null;
  }

  const toggleAlert = (index: number) => {
    setExpandedAlertIndex(expandedAlertIndex === index ? null : index);
  };

  return (
    <motion.div 
      className="weather-alerts"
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
          animate={{ 
            scale: [1, 1.1, 1],
            color: ["#ff0000", "#ff6b6b", "#ff0000"]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ⚠️
        </motion.span> Weather Alerts ({alerts.length})
      </motion.h2>

      <motion.div 
        className="alerts-container"
        initial={{ height: 0 }}
        animate={{ height: 'auto' }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {alerts.map((alert, index) => (
          <motion.div 
            key={`${alert.event}-${index}`}
            className="alert-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            style={{ 
              borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
            }}
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0px 5px 15px rgba(0,0,0,0.15)"
            }}
          >
            <motion.div 
              className="alert-header"
              onClick={() => toggleAlert(index)}
              whileHover={{ backgroundColor: 'rgba(0,0,0,0.05)' }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="alert-title">
                <motion.span 
                  className="alert-icon"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                >
                  ⚠️
                </motion.span>
                <span className="alert-event">{alert.event}</span>
              </div>
              <div className="alert-info">
                <span className="alert-severity" style={{ color: getSeverityColor(alert.severity) }}>
                  {alert.severity}
                </span>
                <motion.span
                  animate={{ rotate: expandedAlertIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="expand-icon"
                >
                  ↓
                </motion.span>
              </div>
            </motion.div>

            <AnimatePresence>
              {expandedAlertIndex === index && (
                <motion.div 
                  className="alert-details"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="alert-description">{alert.description}</p>
                  <div className="alert-time">
                    <p><strong>From:</strong> {formatTime(alert.start)}</p>
                    <p><strong>Until:</strong> {formatTime(alert.end)}</p>
                  </div>
                  <p className="alert-source">Source: {alert.sender_name}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default WeatherAlerts; 