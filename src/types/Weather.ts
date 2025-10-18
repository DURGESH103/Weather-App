export type TemperatureUnit = 'celsius' | 'fahrenheit';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface WeatherAlert {
  sender_name: string;
  event: string;
  start: number;
  end: number;
  description: string;
  severity: 'Minor' | 'Moderate' | 'Severe' | 'Extreme';
}

export interface WeatherData {
  city: string;
  country: string;
  date: number;
  temperature: number;
  description: string;
  icon: string;
  feels_like: number;
  humidity: number;
  wind: number;
  pressure: number;
  uv_index?: number;
  visibility?: number;
  precipitation?: number;
  sunrise?: number;
  sunset?: number;
  lat?: number;
  lon?: number;
  alerts?: WeatherAlert[];
}

export interface DayNightTemperature {
  day?: number;
  night?: number;
  min: number;
  max: number;
}

export interface ForecastData {
  date: number; 
  temperature: DayNightTemperature;
  description: string;
  icon: string;
  humidity?: number;
  wind?: number;
  chance_of_rain?: number;
  precipitation?: number;
  sunrise?: number;
  sunset?: number;
}

export interface ClimateData {
  month: string;
  temperature: {
    avg: number;
    min: number;
    max: number;
  };
  precipitation: number;
}

export interface AirPollutionData {
  aqi: number; // 1 to 5
  components: {
    co: number;
    no: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    nh3: number;
  };
}

export interface HourlyForecastData {
  time: number;
  temperature: number;
  feels_like: number;
  description: string;
  icon: string;
  precipitation_probability: number;
  humidity: number;
  wind: number;
}

export interface WeatherError {
  message: string;
} 