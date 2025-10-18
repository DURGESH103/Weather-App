import React, { useState, useEffect } from 'react';
import './styles/index.css';
import SearchForm from './components/SearchForm';
import CurrentWeather from './components/CurrentWeather';
import ForecastList from './components/ForecastList';
import ClimateForecast from './components/ClimateForecast';
import AirPollution from './components/AirPollution';
import ErrorMessage from './components/ErrorMessage';
import useGeolocation from './hooks/useGeolocation';
import useWeatherBackground from './hooks/useWeatherBackground';
import WeatherMap from './components/WeatherMap';
import { MapToggle } from './components/MapToggle';
import WeatherAlerts from './components/WeatherAlerts';
import HourlyForecast from './components/HourlyForecast';
import WeatherChart from './components/WeatherChart';
import SunriseSunset from './components/SunriseSunset';
import { 
  getCurrentWeatherByCity, 
  getCurrentWeatherByCoords,
  getForecastByCity,
  getForecastByCoords,
  getClimateForecastByCity,
  getClimateForecastByCoords,
  getAirPollutionByCoords,
  getWeatherData
} from './services/weatherService';
import { 
  WeatherData, 
  ForecastData, 
  ClimateData, 
  AirPollutionData, 
  TemperatureUnit,
  Coordinates,
  HourlyForecastData,
  WeatherAlert
} from './types/Weather';
import LocationDetails from './components/LocationDetails';
import { useTimeOfDayBackground, TimeOfDay } from './hooks/useTimeOfDayBackground';
import useStarAnimation from './hooks/useStarAnimation';
import useWeatherAnimation from './hooks/useWeatherAnimation';

const App: React.FC = () => {
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData[]>([]);
  const [climate, setClimate] = useState<ClimateData[]>([]);
  const [airPollution, setAirPollution] = useState<AirPollutionData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [temperatureUnit, setTemperatureUnit] = useState<TemperatureUnit>('celsius');
  const [searchedCity, setSearchedCity] = useState<string>('');
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [showClimate, setShowClimate] = useState<boolean>(false);
  const [isGeolocating, setIsGeolocating] = useState<boolean>(false);
  const [isLocationMode, setIsLocationMode] = useState<boolean>(false);
  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [showMap, setShowMap] = useState<boolean>(false);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecastData[]>([]);
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  
  const { coordinates, loading: geoLoading, error: geoError } = useGeolocation();
  
  // Apply the dynamic background if weather data is available
  useWeatherBackground(currentWeather?.description || '');

  // Apply time of day background
  useTimeOfDayBackground(timeOfDay);

  // Generate stars for night sky
  useStarAnimation(timeOfDay === 'night');

  // Apply weather animations
  useWeatherAnimation(currentWeather?.description || '');

  // Fetch weather for user's location on initial load
  useEffect(() => {
    if (coordinates && !searchedCity && initialLoad) {
      fetchWeatherByCoordinates(coordinates.lat, coordinates.lon);
      setInitialLoad(false);
    }
  }, [coordinates, searchedCity, initialLoad]);

  // Refetch data when temperature unit changes
  useEffect(() => {
    if (searchedCity) {
      handleCitySearch(searchedCity);
    } else if (coordinates && !initialLoad) {
      fetchWeatherByCoordinates(coordinates.lat, coordinates.lon);
    }
  }, [temperatureUnit]);

  // Check and update time of day every minute
  useEffect(() => {
    const updateTimeOfDay = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) setTimeOfDay('morning');
      else if (hour >= 12 && hour < 17) setTimeOfDay('day');
      else if (hour >= 17 && hour < 21) setTimeOfDay('evening');
      else setTimeOfDay('night');
    };

    updateTimeOfDay();
    const interval = setInterval(updateTimeOfDay, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getWeatherData();
        setCurrentWeather(data);
      } catch (err) {
        setError('Failed to fetch weather data. Please try again later.');
        console.error('Error fetching weather data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, []);

  const fetchWeatherByCoordinates = async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch regular weather data
      const [weatherData, forecastData] = await Promise.all([
        getCurrentWeatherByCoords({ lat, lon }, temperatureUnit),
        getForecastByCoords({ lat, lon }, temperatureUnit)
      ]);
      
      setCurrentWeather(weatherData);
      setForecast(forecastData);
      
      // Generate mock hourly forecast and alerts data
      setHourlyForecast(generateMockHourlyForecast(weatherData));
      setWeatherAlerts(generateMockWeatherAlerts(weatherData));
      
      // Fetch air pollution data
      try {
        const pollutionData = await getAirPollutionByCoords({ lat, lon });
        setAirPollution(pollutionData);
      } catch (pollutionErr) {
        console.error("Error fetching air pollution data:", pollutionErr);
        // Don't set an error - we'll just not show the air pollution component
      }
      
      // Try to fetch climate data (might require pro subscription)
      if (showClimate) {
        try {
          const climateData = await getClimateForecastByCoords({ lat, lon }, temperatureUnit);
          setClimate(climateData);
        } catch (climateErr) {
          console.error("Error fetching climate data:", climateErr);
          // Don't set an error - we'll just not show the climate component
        }
      }
    } catch (err) {
      setError('Failed to fetch weather data. Please check your API key in weatherService.ts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySearch = async (city: string) => {
    setLoading(true);
    setError(null);
    setSearchedCity(city);
    setIsLocationMode(false);
    
    try {
      // Fetch regular weather data
      const [weatherData, forecastData] = await Promise.all([
        getCurrentWeatherByCity(city, temperatureUnit),
        getForecastByCity(city, temperatureUnit)
      ]);
      
      setCurrentWeather(weatherData);
      setForecast(forecastData);
      
      // Generate mock hourly forecast and alerts data
      setHourlyForecast(generateMockHourlyForecast(weatherData));
      setWeatherAlerts(generateMockWeatherAlerts(weatherData));
      
      // For city searches, we need coordinates for air pollution
      const lat = weatherData.lat || 0;
      const lon = weatherData.lon || 0;
      
      if (lat && lon) {
        // Fetch air pollution data
        try {
          const pollutionData = await getAirPollutionByCoords({ lat, lon });
          setAirPollution(pollutionData);
        } catch (pollutionErr) {
          console.error("Error fetching air pollution data:", pollutionErr);
        }
        
        // Try to fetch climate data (might require pro subscription)
        if (showClimate) {
          try {
            const climateData = await getClimateForecastByCity(city, weatherData.country, temperatureUnit);
            setClimate(climateData);
          } catch (climateErr) {
            console.error("Error fetching climate data:", climateErr);
          }
        }
      }
    } catch (err) {
      setError(`Could not find weather data for "${city}". Please check your API key in weatherService.ts`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnitChange = (unit: TemperatureUnit) => {
    setTemperatureUnit(unit);
  };

  const toggleClimateDisplay = () => {
    setShowClimate(!showClimate);
    
    // If turning on climate and we have coordinates/city, fetch climate data
    if (!showClimate) {
      if (searchedCity) {
        handleCitySearch(searchedCity);
      } else if (coordinates) {
        fetchWeatherByCoordinates(coordinates.lat, coordinates.lon);
      }
    }
  };

  const handleLocationRequest = () => {
    setIsGeolocating(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setIsGeolocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetchWeatherByCoordinates(lat, lon);
        setSearchedCity('');
        setIsGeolocating(false);
        setIsLocationMode(true);
      },
      (error) => {
        setError(`Geolocation error: ${error.message}`);
        setIsGeolocating(false);
      },
      { maximumAge: 0, timeout: 5000, enableHighAccuracy: true }
    );
  };

  const handleMapLocationSelect = async (lat: number, lon: number) => {
    fetchWeatherByCoordinates(lat, lon);
    setSearchedCity('');
    setIsLocationMode(true);
  };

  // Generate mock hourly forecast data based on current weather
  const generateMockHourlyForecast = (weather: WeatherData): HourlyForecastData[] => {
    if (!weather) return [];
    
    const now = Math.floor(Date.now() / 1000);
    const hourInSeconds = 3600;
    
    return Array.from({ length: 24 }, (_, i) => {
      // Create variations in temperature to simulate a realistic day
      const hourOffset = i - new Date().getHours();
      const timeOfDayFactor = hourOffset > 0 && hourOffset < 12 ? 1 : -0.5;
      const randomVariation = (Math.random() * 4 - 2);
      const tempVariation = timeOfDayFactor + randomVariation;
      
      return {
        time: now + (hourInSeconds * i),
        temperature: Math.round((weather.temperature + tempVariation) * 10) / 10,
        feels_like: Math.round((weather.feels_like + tempVariation * 0.8) * 10) / 10,
        description: weather.description,
        icon: weather.icon,
        precipitation_probability: Math.round(Math.random() * 100),
        humidity: Math.max(30, Math.min(90, weather.humidity + Math.round(Math.random() * 20 - 10))),
        wind: Math.max(1, Math.min(10, weather.wind + Math.round(Math.random() * 4 - 2)))
      };
    });
  };
  
  // Generate mock weather alert data
  const generateMockWeatherAlerts = (weather: WeatherData): WeatherAlert[] => {
    if (!weather || Math.random() > 0.5) return []; // 50% chance of having alerts
    
    const now = Math.floor(Date.now() / 1000);
    const dayInSeconds = 86400;
    
    const possibleAlerts = [
      {
        event: 'High Temperature Alert',
        description: 'Temperatures expected to reach unusually high levels. Stay hydrated and avoid extended exposure to the sun.',
        severity: 'Moderate' as const
      },
      {
        event: 'Heavy Rain Warning',
        description: 'Heavy rainfall expected in the area. Possible flooding in low-lying areas. Avoid unnecessary travel.',
        severity: 'Severe' as const
      },
      {
        event: 'Strong Wind Advisory',
        description: 'Strong winds expected with gusts reaching up to 60 km/h. Secure loose objects and be cautious when driving.',
        severity: 'Minor' as const
      },
      {
        event: 'Thunderstorm Watch',
        description: 'Conditions are favorable for the development of severe thunderstorms. Stay alert for changing weather conditions.',
        severity: 'Moderate' as const
      }
    ];
    
    // Select 1-2 random alerts
    const numAlerts = Math.floor(Math.random() * 2) + 1;
    const selectedAlerts = [];
    
    for (let i = 0; i < numAlerts; i++) {
      const randomIndex = Math.floor(Math.random() * possibleAlerts.length);
      const alertTemplate = possibleAlerts[randomIndex];
      
      selectedAlerts.push({
        sender_name: 'Weather Service',
        event: alertTemplate.event,
        start: now,
        end: now + dayInSeconds * (Math.random() * 2 + 1), // 1-3 days
        description: alertTemplate.description,
        severity: alertTemplate.severity
      });
      
      // Remove the selected alert to avoid duplicates
      possibleAlerts.splice(randomIndex, 1);
      if (possibleAlerts.length === 0) break;
    }
    
    return selectedAlerts;
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loader">Loading weather data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!currentWeather) {
    return (
      <div className="app-container">
        <div className="error-message">No weather data available</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header>
        <h1>Weather Forecast App</h1>
      </header>
      
      <main className={`container ${isLocationMode ? 'location-loaded' : ''}`}>
        <SearchForm 
          onSearch={handleCitySearch} 
          isLoading={loading} 
          onLocationRequest={handleLocationRequest}
          isGeolocating={isGeolocating}
        />
        
        <MapToggle isVisible={showMap} onToggle={() => setShowMap(!showMap)} />

        {showMap && currentWeather && (
          <WeatherMap
            coordinates={{ 
              lat: currentWeather.lat ?? 0, 
              lon: currentWeather.lon ?? 0 
            }}
            onLocationSelect={handleMapLocationSelect}
            weatherData={currentWeather}
            isVisible={showMap}
          />
        )}
        
        {error && <ErrorMessage message={error} />}
        
        {loading || (geoLoading && initialLoad) ? (
          <div className="loader" />
        ) : (
          <>
            {!currentWeather && !error && (
              <div className="welcome-message">
                <h2>Welcome to the Weather App!</h2>
                <p>Search for a city above to get weather information</p>
                <div className="api-key-warning">
                  <p><strong>IMPORTANT:</strong> You need to set your OpenWeatherMap API key in the <code>src/services/weatherService.ts</code> file.</p>
                  <p>Replace <code>YOUR_ACTUAL_API_KEY_HERE</code> with your API key from <a href="https://openweathermap.org/" target="_blank" rel="noopener noreferrer">OpenWeatherMap</a>.</p>
                </div>
                {geoError && (
                  <ErrorMessage message="Geolocation is not available. Please search for a city manually." />
                )}
                {!geoError && initialLoad && (
                  <p>Attempting to get your current location...</p>
                )}
              </div>
            )}
          
            {currentWeather && (
              <>
                {/* Show weather alerts if available */}
                {weatherAlerts.length > 0 && (
                  <WeatherAlerts alerts={weatherAlerts} />
                )}
                
                <CurrentWeather
                  weatherData={currentWeather}
                  temperatureUnit={temperatureUnit}
                  onUnitChange={handleUnitChange}
                  timeOfDay={timeOfDay}
                  onViewLocationDetails={() => setShowLocationDetails(true)}
                />

                {/* Add SunriseSunset component */}
                {currentWeather.sunrise && currentWeather.sunset && (
                  <SunriseSunset
                    weatherData={currentWeather}
                    timeOfDay={timeOfDay}
                  />
                )}

                {/* Add HourlyForecast component */}
                {hourlyForecast.length > 0 && (
                  <HourlyForecast
                    hourlyData={hourlyForecast}
                    temperatureUnit={temperatureUnit}
                  />
                )}

                {forecast.length > 0 && (
                  <ForecastList
                    forecastData={forecast}
                    temperatureUnit={temperatureUnit}
                  />
                )}
                
                {/* Add WeatherChart component */}
                {(forecast.length > 0 || hourlyForecast.length > 0) && (
                  <WeatherChart
                    forecastData={forecast}
                    hourlyData={hourlyForecast}
                    temperatureUnit={temperatureUnit}
                    chartType="daily"
                  />
                )}

                {airPollution.length > 0 && (
                  <AirPollution pollutionData={airPollution} />
                )}

                <div className="climate-toggle">
                  <button
                    onClick={toggleClimateDisplay}
                    className={showClimate ? 'active' : ''}
                  >
                    {showClimate ? 'Hide Climate Forecast' : 'Show Climate Forecast'}
                  </button>
                  <p className="note">Note: Climate forecast requires a Pro subscription to OpenWeatherMap</p>
                </div>

                {showClimate && climate.length > 0 && (
                  <ClimateForecast
                    climateData={climate}
                    temperatureUnit={temperatureUnit}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>
      
      <footer>
        <p>
          Powered by <a href="https://openweathermap.org/" target="_blank" rel="noopener noreferrer">OpenWeatherMap API</a>
        </p>
      </footer>

      {showLocationDetails && currentWeather && (
        <LocationDetails
          coordinates={{
            lat: currentWeather.lat ?? 0,
            lon: currentWeather.lon ?? 0
          }}
          isVisible={showLocationDetails}
          onClose={() => setShowLocationDetails(false)}
        />
      )}
    </div>
  );
};

export default App;
