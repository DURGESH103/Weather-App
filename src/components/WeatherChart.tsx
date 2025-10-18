import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ForecastData, HourlyForecastData, TemperatureUnit } from '../types/Weather';
import './WeatherChart.css';

interface WeatherChartProps {
  forecastData?: ForecastData[];
  hourlyData?: HourlyForecastData[];
  temperatureUnit: TemperatureUnit;
  chartType?: 'daily' | 'hourly';
}

const WeatherChart: React.FC<WeatherChartProps> = ({ 
  forecastData = [], 
  hourlyData = [], 
  temperatureUnit,
  chartType = 'daily'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'hourly'>(chartType);
  const [animationProgress, setAnimationProgress] = useState(0);

  // Animation hook to smoothly animate the chart drawing
  useEffect(() => {
    let animationFrame: number;
    let startTime: number;
    
    const animateChart = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 1000, 1); // 1 second animation
      setAnimationProgress(progress);
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animateChart);
      }
    };
    
    if (isCanvasReady) {
      animationFrame = requestAnimationFrame(animateChart);
    }
    
    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isCanvasReady]);

  // Detect when data is available and the canvas is created
  useEffect(() => {
    if (canvasRef.current && ((activeTab === 'daily' && forecastData.length > 0) || 
        (activeTab === 'hourly' && hourlyData.length > 0))) {
      setIsCanvasReady(true);
    }
  }, [canvasRef, forecastData, hourlyData, activeTab]);

  // Draw chart when the canvas is ready or data/animation progress changes
  useEffect(() => {
    const drawChart = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Make canvas responsive
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth - 20; // Padding
        canvas.height = Math.min(300, window.innerHeight * 0.3); // Responsive height
      }
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Set up dimensions
      const width = canvas.width;
      const height = canvas.height;
      const padding = { top: 30, right: 20, bottom: 60, left: 40 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;
      
      // Choose data based on active tab
      const data = activeTab === 'daily' 
        ? forecastData.map(item => ({
            label: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
            temperature: item.temperature.max,
            minTemperature: item.temperature.min
          })).slice(0, 5)
        : hourlyData.slice(0, 12).map(item => ({
            label: new Date(item.time).toLocaleTimeString('en-US', { hour: '2-digit' }),
            temperature: item.temperature,
            minTemperature: null
          }));
      
      if (data.length === 0) return;
      
      // Find min/max temperatures
      const allTemps = data.flatMap(item => 
        item.minTemperature !== null 
          ? [item.temperature, item.minTemperature as number] 
          : [item.temperature]
      );
      const maxTemp = Math.max(...allTemps);
      const minTemp = Math.min(...allTemps);
      const tempRange = Math.max(1, maxTemp - minTemp + 4); // Add padding
      
      // Determine scale
      const xScale = chartWidth / (data.length - 1);
      const yScale = chartHeight / tempRange;
      
      // Enhanced styling
      ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      
      // Draw subtle grid lines with animation
      if (animationProgress > 0.1) {
        const gridProgress = Math.min(1, (animationProgress - 0.1) / 0.3);
        const gridAlpha = 0.1 * gridProgress;
        ctx.strokeStyle = `rgba(200, 200, 200, ${gridAlpha})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        
        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
          const y = padding.top + (chartHeight / 4) * i;
          ctx.beginPath();
          ctx.moveTo(padding.left, y);
          ctx.lineTo(padding.left + chartWidth * gridProgress, y);
          ctx.stroke();
        }
        
        // Vertical grid lines
        for (let i = 0; i < data.length; i++) {
          const x = padding.left + i * xScale;
          ctx.beginPath();
          ctx.moveTo(x, padding.top + chartHeight);
          ctx.lineTo(x, padding.top + chartHeight - chartHeight * gridProgress);
          ctx.stroke();
        }
        
        ctx.setLineDash([]);
      }
      
      // Animation progress for line drawing
      const animProgress = Math.min(1, animationProgress * 1.5);
      const pointsToShow = Math.ceil(data.length * animProgress);
      
      // Create gradient for max temperature line
      const maxGradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
      maxGradient.addColorStop(0, '#f8961e');
      maxGradient.addColorStop(1, 'rgba(248, 150, 30, 0.5)');
      
      // Draw max temperature line with gradient
      ctx.beginPath();
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(248, 150, 30, 0.3)';
      ctx.strokeStyle = maxGradient;
      ctx.lineWidth = 4;
      
      data.slice(0, pointsToShow).forEach((point, i) => {
        const x = padding.left + i * xScale;
        const y = padding.top + chartHeight - ((point.temperature - minTemp + 2) * yScale);
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          // Create a smooth curve instead of straight lines
          const prevX = padding.left + (i - 1) * xScale;
          const prevY = padding.top + chartHeight - ((data[i-1].temperature - minTemp + 2) * yScale);
          
          const cp1x = prevX + (x - prevX) / 3;
          const cp1y = prevY;
          const cp2x = prevX + 2 * (x - prevX) / 3;
          const cp2y = y;
          
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
        }
      });
      ctx.stroke();
      
      // Draw min temperature line if available
      if (activeTab === 'daily') {
        // Create gradient for min temperature line
        const minGradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
        minGradient.addColorStop(0, 'rgba(74, 111, 161, 0.7)');
        minGradient.addColorStop(1, 'rgba(74, 111, 161, 0.3)');
        
        ctx.beginPath();
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(74, 111, 161, 0.3)';
        ctx.strokeStyle = minGradient;
        
        let firstPoint = true;
        data.slice(0, pointsToShow).forEach((point, i) => {
          if (point.minTemperature === null) return;
          
          const x = padding.left + i * xScale;
          const y = padding.top + chartHeight - ((point.minTemperature as number - minTemp + 2) * yScale);
          
          if (firstPoint || data[i-1].minTemperature === null) {
            ctx.moveTo(x, y);
            firstPoint = false;
          } else {
            // Create a smooth curve for min temperature line too
            const prevX = padding.left + (i - 1) * xScale;
            const prevY = padding.top + chartHeight - ((data[i-1].minTemperature as number - minTemp + 2) * yScale);
            
            const cp1x = prevX + (x - prevX) / 3;
            const cp1y = prevY;
            const cp2x = prevX + 2 * (x - prevX) / 3;
            const cp2y = y;
            
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
          }
        });
        ctx.stroke();
      }
      
      // Draw area between max and min temperature
      if (activeTab === 'daily' && animationProgress > 0.6 && pointsToShow > 1) {
        ctx.beginPath();
        ctx.shadowBlur = 0; // Disable shadow for fill
        
        // Create gradient fill
        const areaGradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
        areaGradient.addColorStop(0, 'rgba(248, 150, 30, 0.15)');
        areaGradient.addColorStop(1, 'rgba(74, 111, 161, 0.15)');
        ctx.fillStyle = areaGradient;
        
        // Start at the first max point
        const startX = padding.left;
        const startMaxY = padding.top + chartHeight - ((data[0].temperature - minTemp + 2) * yScale);
        ctx.moveTo(startX, startMaxY);
        
        // Draw the top line (max temperatures)
        data.slice(0, pointsToShow).forEach((point, i) => {
          if (i === 0) return; // Skip first point as we already moved there
          
          const x = padding.left + i * xScale;
          const y = padding.top + chartHeight - ((point.temperature - minTemp + 2) * yScale);
          
          // Create a smooth curve
          const prevX = padding.left + (i - 1) * xScale;
          const prevY = padding.top + chartHeight - ((data[i-1].temperature - minTemp + 2) * yScale);
          
          const cp1x = prevX + (x - prevX) / 3;
          const cp1y = prevY;
          const cp2x = prevX + 2 * (x - prevX) / 3;
          const cp2y = y;
          
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
        });
        
        // Draw from the last max point to the last min point
        const lastIndex = pointsToShow - 1;
        const lastX = padding.left + lastIndex * xScale;
        const lastMinY = padding.top + chartHeight - ((data[lastIndex].minTemperature as number - minTemp + 2) * yScale);
        ctx.lineTo(lastX, lastMinY);
        
        // Draw the bottom line (min temperatures) in reverse
        for (let i = lastIndex; i > 0; i--) {
          const point = data[i];
          const prevPoint = data[i-1];
          if (point.minTemperature === null || prevPoint.minTemperature === null) continue;
          
          const x = padding.left + i * xScale;
          const y = padding.top + chartHeight - ((point.minTemperature as number - minTemp + 2) * yScale);
          const prevX = padding.left + (i - 1) * xScale;
          const prevY = padding.top + chartHeight - ((prevPoint.minTemperature as number - minTemp + 2) * yScale);
          
          const cp1x = x - (x - prevX) / 3;
          const cp1y = y;
          const cp2x = x - 2 * (x - prevX) / 3;
          const cp2y = prevY;
          
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, prevX, prevY);
        }
        
        // Close the path
        const firstMinY = padding.top + chartHeight - ((data[0].minTemperature as number - minTemp + 2) * yScale);
        ctx.lineTo(startX, firstMinY);
        ctx.closePath();
        ctx.fill();
      }
      
      // Reset shadow
      ctx.shadowBlur = 0;
      
      // Draw points and temperature labels - after animation completes
      if (animationProgress > 0.7) {
        // Alpha based on animation progress
        const alpha = (animationProgress - 0.7) / 0.3;
        
        data.forEach((point, i) => {
          const x = padding.left + i * xScale;
          const maxY = padding.top + chartHeight - ((point.temperature - minTemp + 2) * yScale);
          
          // Draw max temperature point with animation
          ctx.beginPath();
          const maxPointGradient = ctx.createRadialGradient(x, maxY, 0, x, maxY, 8);
          maxPointGradient.addColorStop(0, `rgba(248, 150, 30, ${alpha})`);
          maxPointGradient.addColorStop(1, `rgba(248, 150, 30, 0)`);
          
          ctx.fillStyle = `rgba(248, 150, 30, ${alpha})`;
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 2;
          ctx.arc(x, maxY, 5, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
          
          // Draw max temperature label with a nice background
          const maxLabel = `${point.temperature}°${temperatureUnit === 'celsius' ? 'C' : 'F'}`;
          const textWidth = ctx.measureText(maxLabel).width;
          
          // Label background
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
          ctx.beginPath();
          ctx.roundRect(x - textWidth/2 - 5, maxY - 30, textWidth + 10, 20, 5);
          ctx.fill();
          
          // Label text
          ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
          ctx.fillText(maxLabel, x, maxY - 16);
          
          // Draw min temperature point and label if available
          if (activeTab === 'daily' && point.minTemperature !== null) {
            const minY = padding.top + chartHeight - ((point.minTemperature as number - minTemp + 2) * yScale);
            
            // Min temperature point with animation
            ctx.beginPath();
            ctx.fillStyle = `rgba(74, 111, 161, ${alpha})`;
            ctx.strokeStyle = 'white';
            ctx.arc(x, minY, 5, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
            
            // Min temperature label with background
            const minLabel = `${point.minTemperature}°${temperatureUnit === 'celsius' ? 'C' : 'F'}`;
            const minTextWidth = ctx.measureText(minLabel).width;
            
            // Label background 
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
            ctx.beginPath();
            ctx.roundRect(x - minTextWidth/2 - 5, minY + 10, minTextWidth + 10, 20, 5);
            ctx.fill();
            
            // Label text
            ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            ctx.fillText(minLabel, x, minY + 24);
          }
        });
      }
      
      // Draw x-axis labels with animation
      if (animationProgress > 0.8) {
        const labelAlpha = (animationProgress - 0.8) / 0.2;
        
        // Add floating effect to the labels
        const floatingOffset = Math.sin(Date.now() / 1000) * 2;
        
        data.forEach((point, i) => {
          const x = padding.left + i * xScale;
          const y = height - padding.bottom / 2 + floatingOffset;
          
          // Background for label
          const textWidth = ctx.measureText(point.label).width;
          ctx.fillStyle = `rgba(240, 240, 240, ${labelAlpha * 0.7})`;
          ctx.beginPath();
          ctx.roundRect(x - textWidth/2 - 5, y - 10, textWidth + 10, 20, 5);
          ctx.fill();
          
          // Label text
          ctx.fillStyle = `rgba(0, 0, 0, ${labelAlpha})`;
          ctx.fillText(point.label, x, y + 4);
        });
      }
    };
    
    if (isCanvasReady) {
      drawChart();
      
      // Add window resize listener for responsive chart
      const handleResize = () => {
        drawChart();
      };
      
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [forecastData, hourlyData, temperatureUnit, isCanvasReady, animationProgress, activeTab]);

  const handleTabChange = (tab: 'daily' | 'hourly') => {
    setActiveTab(tab);
    setAnimationProgress(0);
    setIsCanvasReady(false);
    setTimeout(() => setIsCanvasReady(true), 100);
  };

  return (
    <motion.div 
      className="weather-chart-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.7, 
        ease: [0.22, 1, 0.36, 1] 
      }}
      whileHover={{ 
        boxShadow: "0 15px 40px rgba(0, 0, 0, 0.12)"
      }}
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <motion.span
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            repeatType: "reverse" 
          }}
        >
          📈
        </motion.span> Temperature Trends
      </motion.h2>
      
      <motion.div 
        className="chart-tabs"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.button 
          className={`chart-tab ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => handleTabChange('daily')}
          whileHover={{ y: -3, scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={forecastData.length === 0}
          transition={{ type: "spring", stiffness: 500 }}
        >
          Daily Forecast
        </motion.button>
        <motion.button 
          className={`chart-tab ${activeTab === 'hourly' ? 'active' : ''}`}
          onClick={() => handleTabChange('hourly')}
          whileHover={{ y: -3, scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={hourlyData.length === 0}
          transition={{ type: "spring", stiffness: 500 }}
        >
          Hourly Forecast
        </motion.button>
      </motion.div>
      
      <motion.div 
        className="chart-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <canvas 
          ref={canvasRef} 
          width="600" 
          height="300" 
          className="temperature-chart" 
        />
        
        <AnimatePresence>
          {!isCanvasReady && (
            <motion.div 
              className="chart-loading"
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: 1,
                scale: [0.98, 1, 0.98]
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 360]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                style={{ marginRight: "10px", display: "inline-block" }}
              >
                ⏳
              </motion.div>
              Loading chart data...
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
      <motion.div 
        className="chart-legend"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <motion.div 
          className="legend-item"
          whileHover={{ scale: 1.1 }}
        >
          <motion.span 
            className="legend-color" 
            style={{ backgroundColor: '#f8961e' }}
            animate={{ 
              boxShadow: ['0 0 0px rgba(248, 150, 30, 0)', '0 0 8px rgba(248, 150, 30, 0.7)', '0 0 0px rgba(248, 150, 30, 0)']
            }}
            transition={{ duration: 2, repeat: Infinity }}
          ></motion.span>
          <span>{activeTab === 'daily' ? 'Max Temperature' : 'Temperature'}</span>
        </motion.div>
        {activeTab === 'daily' && (
          <motion.div 
            className="legend-item"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            whileHover={{ scale: 1.1 }}
          >
            <motion.span 
              className="legend-color" 
              style={{ backgroundColor: '#4a6fa1' }}
              animate={{ 
                boxShadow: ['0 0 0px rgba(74, 111, 161, 0)', '0 0 8px rgba(74, 111, 161, 0.7)', '0 0 0px rgba(74, 111, 161, 0)']
              }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            ></motion.span>
            <span>Min Temperature</span>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WeatherChart; 