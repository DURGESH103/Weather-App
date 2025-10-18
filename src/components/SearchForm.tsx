import React, { useState, FormEvent, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchFormProps {
  onSearch: (city: string) => void;
  isLoading: boolean;
  onLocationRequest?: () => void;
  isGeolocating?: boolean;
}

// Popular cities for suggestions
const POPULAR_CITIES = [
  'London', 'New York', 'Tokyo', 'Paris', 'Sydney',
  'Dubai', 'Singapore', 'Hong Kong', 'Toronto', 'Berlin'
];

const SearchForm: React.FC<SearchFormProps> = ({ 
  onSearch, 
  isLoading, 
  onLocationRequest, 
  isGeolocating = false 
}) => {
  const [city, setCity] = useState('');
  const [isLocationButtonAnimating, setIsLocationButtonAnimating] = useState(false);
  const [showLocationSuccess, setShowLocationSuccess] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const searchFormRef = useRef<HTMLDivElement>(null);

  // Save search history to localStorage
  useEffect(() => {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
  }, [searchHistory]);

  // Handle clicks outside suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchFormRef.current && !searchFormRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isGeolocating && !isLocationButtonAnimating) {
      setIsLocationButtonAnimating(true);
    } else if (!isGeolocating && isLocationButtonAnimating) {
      if (showLocationSuccess) return;
      
      setShowLocationSuccess(true);
      setTimeout(() => {
        setIsLocationButtonAnimating(false);
        
        setTimeout(() => {
          setShowLocationSuccess(false);
        }, 2000);
      }, 500);
    }
  }, [isGeolocating, isLocationButtonAnimating]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (city.trim()) {
      onSearch(city.trim());
      // Add to search history if not already present
      if (!searchHistory.includes(city.trim())) {
        setSearchHistory(prev => [city.trim(), ...prev].slice(0, 5));
      }
      setShowSuggestions(false);
    }
  };

  const handleLocationClick = () => {
    if (onLocationRequest) {
      setIsLocationButtonAnimating(true);
      onLocationRequest();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCity(value);
    
    // Generate suggestions
    if (value.trim()) {
      const historyMatches = searchHistory.filter(item => 
        item.toLowerCase().includes(value.toLowerCase())
      );
      const popularMatches = POPULAR_CITIES.filter(item => 
        item.toLowerCase().includes(value.toLowerCase())
      );
      // Combine and deduplicate suggestions using Array.from
      setSuggestions(Array.from(new Set([...historyMatches, ...popularMatches])));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setCity(suggestion);
    onSearch(suggestion);
    setShowSuggestions(false);
    if (!searchHistory.includes(suggestion)) {
      setSearchHistory(prev => [suggestion, ...prev].slice(0, 5));
    }
  };

  return (
    <motion.div 
      className="search-form" 
      ref={searchFormRef}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <form onSubmit={handleSubmit}>
        <motion.div 
          className="form-group"
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="search-input-container">
            <motion.input
              type="text"
              placeholder="Enter city name..."
              value={city}
              onChange={handleInputChange}
              onFocus={() => city.trim() && setShowSuggestions(true)}
              disabled={isLoading}
              className="search-input"
              whileFocus={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            />
            <AnimatePresence>
              {city && (
                <motion.button
                  type="button"
                  className="clear-button"
                  onClick={() => {
                    setCity('');
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ×
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          
          <motion.button 
            type="submit" 
            disabled={isLoading || !city.trim()}
            className="search-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isLoading ? (
              <motion.span 
                className="button-loader"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            ) : (
              <>
                <motion.span 
                  className="search-icon"
                  animate={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
                >
                  🔍
                </motion.span>
                <span>Search</span>
              </>
            )}
          </motion.button>
          
          {onLocationRequest && (
            <motion.div 
              className="location-button-container"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <motion.button 
                type="button" 
                className={`location-button ${isLocationButtonAnimating ? 'animating' : ''} ${isGeolocating ? 'loading' : ''} ${showLocationSuccess ? 'success' : ''}`}
                onClick={handleLocationClick} 
                disabled={isLoading || isGeolocating}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.span 
                  className="location-icon"
                  animate={isGeolocating ? { 
                    scale: [1, 1.2, 1],
                    rotate: [0, 180, 360]
                  } : { y: [0, -3, 0] }}
                  transition={{ 
                    duration: isGeolocating ? 1.5 : 1,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  📍
                </motion.span>
                <span>
                  {isGeolocating ? 'Locating...' : showLocationSuccess ? 'Located!' : 'My Location'}
                </span>
              </motion.button>
              <AnimatePresence>
                {showLocationSuccess && (
                  <motion.div 
                    className="location-success-message"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    Location found!
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>
      </form>

      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div 
            className="suggestions-dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {suggestions.map((suggestion, index) => (
              <motion.div
                key={index}
                className="suggestion-item"
                onClick={() => handleSuggestionClick(suggestion)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                whileHover={{ scale: 1.02, x: 5 }}
              >
                <motion.span 
                  className="suggestion-icon"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                >
                  {searchHistory.includes(suggestion) ? '⌚' : '🌍'}
                </motion.span>
                {suggestion}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!showSuggestions && searchHistory.length > 0 && (
          <motion.div 
            className="recent-searches"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div 
              className="recent-searches-header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <motion.span 
                className="recent-icon"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                ⌚
              </motion.span>
              Recent Searches
            </motion.div>
            <div className="recent-searches-list">
              {searchHistory.map((item, index) => (
                <motion.button
                  key={index}
                  className="recent-search-item"
                  onClick={() => handleSuggestionClick(item)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  whileHover={{ scale: 1.05, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {item}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default SearchForm; 