import React from 'react';
import { motion } from 'framer-motion';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <motion.div 
      className="error"
      initial={{ opacity: 0, y: -50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 20 
      }}
      exit={{ opacity: 0, y: -20, scale: 0.8 }}
    >
      <motion.span
        animate={{ 
          scale: [1, 1.1, 1],
          color: ["#ff0000", "#ff6b6b", "#ff0000"]
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        ⚠️
      </motion.span> {message}
    </motion.div>
  );
};

export default ErrorMessage; 