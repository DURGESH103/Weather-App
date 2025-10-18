import axios from 'axios';
import { Coordinates, WeatherData, ForecastData, ClimateData, AirPollutionData } from '../types/Weather';

// ********************************************************************
// IMPORTANT: Replace this with your actual OpenWeatherMap API key
// ********************************************************************

// Step 1: Sign up at https://openweathermap.org/ to get a free API key
// Step 2: Replace the string below with your API key (just the key, not a URL)

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY || '23cb710b51eeb269dd237ec3b37f01bf'; // Fallback API key

// ********************************************************************
// Example: const API_KEY = "a1b2c3d4e5f6g7h8i9j0abcdef12345";
// ********************************************************************

// Helper function to check if API key appears to be valid
const isValidApiKey = (key: string): boolean => {
  return (
    key !== "your_api_key_here" && 
    !key.includes("https://") &&
    key.length > 10
  );
};

// Helper function to convert Celsius to Fahrenheit
const celsiusToFahrenheit = (celsius: number): number => {
  return Math.round(celsius * 9/5 + 32);
};

// Get current weather by city name
export const getCurrentWeatherByCity = async (city: string, unit: string = 'celsius'): Promise<WeatherData> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    const tempInCelsius = data.main.temp;
    const feelsLikeInCelsius = data.main.feels_like;
    
    const temp = unit === 'celsius' ? Math.round(tempInCelsius) : celsiusToFahrenheit(tempInCelsius);
    const feelsLike = unit === 'celsius' ? Math.round(feelsLikeInCelsius) : celsiusToFahrenheit(feelsLikeInCelsius);

    return {
      city: data.name,
      country: data.sys.country,
      date: data.dt * 1000,
      temperature: temp,
      feels_like: feelsLike,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      pressure: data.main.pressure,
      lat: data.coord.lat,
      lon: data.coord.lon
    };
  } catch (error) {
    console.error("Error fetching current weather:", error);
    throw new Error('Failed to fetch current weather data');
  }
};

// Get current weather by coordinates
export const getCurrentWeatherByCoords = async (coords: Coordinates, unit: string = 'celsius'): Promise<WeatherData> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    const tempInCelsius = data.main.temp;
    const feelsLikeInCelsius = data.main.feels_like;
    
    const temp = unit === 'celsius' ? Math.round(tempInCelsius) : celsiusToFahrenheit(tempInCelsius);
    const feelsLike = unit === 'celsius' ? Math.round(feelsLikeInCelsius) : celsiusToFahrenheit(feelsLikeInCelsius);

    return {
      city: data.name,
      country: data.sys.country,
      date: data.dt * 1000,
      temperature: temp,
      feels_like: feelsLike,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      pressure: data.main.pressure,
      lat: data.coord.lat,
      lon: data.coord.lon
    };
  } catch (error) {
    console.error("Error fetching weather by coordinates:", error);
    throw new Error('Failed to fetch current weather data');
  }
};

// Get 5-day forecast by city name
export const getForecastByCity = async (city: string, unit: string = 'celsius'): Promise<ForecastData[]> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    
    // Group forecast data by day
    const forecastByDay = data.list.reduce((acc: any, item: any) => {
      const date = new Date(item.dt * 1000);
      const day = date.toISOString().split('T')[0];
      
      if (!acc[day]) {
        acc[day] = {
          temps: [],
          icons: [],
          descriptions: [],
          date: item.dt * 1000,
        };
      }
      
      acc[day].temps.push(item.main.temp);
      acc[day].icons.push(item.weather[0].icon);
      acc[day].descriptions.push(item.weather[0].description);
      
      return acc;
    }, {});
    
    // Process the grouped data
    return Object.values(forecastByDay).map((day: any) => {
      const minTempCelsius = Math.min(...day.temps);
      const maxTempCelsius = Math.max(...day.temps);
      
      // Get the most frequent icon and description
      const iconCounts = day.icons.reduce((acc: any, icon: string) => {
        acc[icon] = (acc[icon] || 0) + 1;
        return acc;
      }, {});
      
      const descCounts = day.descriptions.reduce((acc: any, desc: string) => {
        acc[desc] = (acc[desc] || 0) + 1;
        return acc;
      }, {});
      
      const icon = Object.entries(iconCounts).sort((a: any, b: any) => b[1] - a[1])[0][0];
      const description = Object.entries(descCounts).sort((a: any, b: any) => b[1] - a[1])[0][0];
      
      return {
        date: day.date,
        temperature: {
          min: unit === 'celsius' ? Math.round(minTempCelsius) : celsiusToFahrenheit(minTempCelsius),
          max: unit === 'celsius' ? Math.round(maxTempCelsius) : celsiusToFahrenheit(maxTempCelsius),
        },
        icon,
        description,
      };
    }).slice(0, 5); // Limit to 5 days
  } catch (error) {
    console.error("Error fetching forecast by city:", error);
    throw new Error('Failed to fetch forecast data');
  }
};

// Get 5-day forecast by coordinates
export const getForecastByCoords = async (coords: Coordinates, unit: string = 'celsius'): Promise<ForecastData[]> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    
    // Group forecast data by day
    const forecastByDay = data.list.reduce((acc: any, item: any) => {
      const date = new Date(item.dt * 1000);
      const day = date.toISOString().split('T')[0];
      
      if (!acc[day]) {
        acc[day] = {
          temps: [],
          icons: [],
          descriptions: [],
          date: item.dt * 1000,
        };
      }
      
      acc[day].temps.push(item.main.temp);
      acc[day].icons.push(item.weather[0].icon);
      acc[day].descriptions.push(item.weather[0].description);
      
      return acc;
    }, {});
    
    // Process the grouped data
    return Object.values(forecastByDay).map((day: any) => {
      const minTempCelsius = Math.min(...day.temps);
      const maxTempCelsius = Math.max(...day.temps);
      
      // Get the most frequent icon and description
      const iconCounts = day.icons.reduce((acc: any, icon: string) => {
        acc[icon] = (acc[icon] || 0) + 1;
        return acc;
      }, {});
      
      const descCounts = day.descriptions.reduce((acc: any, desc: string) => {
        acc[desc] = (acc[desc] || 0) + 1;
        return acc;
      }, {});
      
      const icon = Object.entries(iconCounts).sort((a: any, b: any) => b[1] - a[1])[0][0];
      const description = Object.entries(descCounts).sort((a: any, b: any) => b[1] - a[1])[0][0];
      
      return {
        date: day.date,
        temperature: {
          min: unit === 'celsius' ? Math.round(minTempCelsius) : celsiusToFahrenheit(minTempCelsius),
          max: unit === 'celsius' ? Math.round(maxTempCelsius) : celsiusToFahrenheit(maxTempCelsius),
        },
        icon,
        description,
      };
    }).slice(0, 5); // Limit to 5 days
  } catch (error) {
    console.error("Error fetching forecast by coordinates:", error);
    throw new Error('Failed to fetch forecast data');
  }
};

// Get climate forecast by city name
export const getClimateForecastByCity = async (city: string, countryCode: string = '', unit: string = 'celsius'): Promise<ClimateData[]> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const locationQuery = countryCode ? `${city},${countryCode}` : city;
    const response = await axios.get(`https://pro.openweathermap.org/data/2.5/forecast/climate?q=${locationQuery}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    
    // Process the data to match ClimateData interface
    return data.list.map((item: any) => {
      const tempAvgCelsius = item.temp.day;
      const tempMinCelsius = item.temp.min;
      const tempMaxCelsius = item.temp.max;
      
      const date = new Date(item.dt * 1000);
      const month = date.toLocaleDateString('en-US', { month: 'long' });
      
      return {
        month: month,
        temperature: {
          avg: unit === 'celsius' ? Math.round(tempAvgCelsius) : celsiusToFahrenheit(tempAvgCelsius),
          min: unit === 'celsius' ? Math.round(tempMinCelsius) : celsiusToFahrenheit(tempMinCelsius),
          max: unit === 'celsius' ? Math.round(tempMaxCelsius) : celsiusToFahrenheit(tempMaxCelsius),
        },
        precipitation: item.rain || 0,
      };
    }).slice(0, 30); // Climate forecast typically provides 30 days
  } catch (error) {
    console.error("Error fetching climate forecast:", error);
    throw new Error('Failed to fetch climate forecast data. Note: Climate forecast requires a paid OpenWeatherMap subscription.');
  }
};

// Get climate forecast by coordinates
export const getClimateForecastByCoords = async (coords: Coordinates, unit: string = 'celsius'): Promise<ClimateData[]> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`https://pro.openweathermap.org/data/2.5/forecast/climate?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`);

    const data = response.data;
    
    // Process the data to match ClimateData interface
    return data.list.map((item: any) => {
      const tempAvgCelsius = item.temp.day;
      const tempMinCelsius = item.temp.min;
      const tempMaxCelsius = item.temp.max;
      
      const date = new Date(item.dt * 1000);
      const month = date.toLocaleDateString('en-US', { month: 'long' });
      
      return {
        month: month,
        temperature: {
          avg: unit === 'celsius' ? Math.round(tempAvgCelsius) : celsiusToFahrenheit(tempAvgCelsius),
          min: unit === 'celsius' ? Math.round(tempMinCelsius) : celsiusToFahrenheit(tempMinCelsius),
          max: unit === 'celsius' ? Math.round(tempMaxCelsius) : celsiusToFahrenheit(tempMaxCelsius),
        },
        precipitation: item.rain || 0,
      };
    }).slice(0, 30); // Climate forecast typically provides 30 days
  } catch (error) {
    console.error("Error fetching climate forecast:", error);
    throw new Error('Failed to fetch climate forecast data. Note: Climate forecast requires a paid OpenWeatherMap subscription.');
  }
};

// Get air pollution data by coordinates
export const getAirPollutionByCoords = async (coords: Coordinates): Promise<AirPollutionData[]> => {
  try {
    if (!isValidApiKey(API_KEY)) {
      throw new Error('Invalid API key. Please replace "YOUR_ACTUAL_API_KEY_HERE" with your OpenWeatherMap API key in src/services/weatherService.ts');
    }

    const response = await axios.get(`http://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=${coords.lat}&lon=${coords.lon}&appid=${API_KEY}`);

    const data = response.data;
    
    // Process the data
    return data.list.map((item: any) => {
      return {
        date: item.dt * 1000,
        aqi: item.main.aqi, // Air Quality Index (1-5)
        components: {
          co: item.components.co,
          no: item.components.no,
          no2: item.components.no2,
          o3: item.components.o3,
          so2: item.components.so2,
          pm2_5: item.components.pm2_5,
          pm10: item.components.pm10,
          nh3: item.components.nh3,
        }
      };
    });
  } catch (error) {
    console.error("Error fetching air pollution data:", error);
    throw new Error('Failed to fetch air pollution data');
  }
};

export const getWeatherData = async (): Promise<WeatherData> => {
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

    const { latitude, longitude } = position.coords;
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }

    const data = await response.json();
    return {
      city: data.name,
      country: data.sys.country,
      date: Date.now(),
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      feels_like: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      wind: data.wind.speed,
      pressure: data.main.pressure,
      lat: latitude,
      lon: longitude
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
}; 