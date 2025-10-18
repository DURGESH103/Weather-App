import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface WeatherMapProps {
  coordinates?: { lat: number; lon: number };
  onLocationSelect: (lat: number, lon: number) => void;
  weatherData?: {
    temperature: number;
    description: string;
    icon: string;
  };
  isVisible: boolean;
}

const WeatherMap: React.FC<WeatherMapProps> = ({
  coordinates,
  onLocationSelect,
  weatherData,
  isVisible
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!isVisible) return;

    // Initialize map if it doesn't exist
    if (!mapRef.current) {
      mapRef.current = L.map('weather-map').setView(
        coordinates ? [coordinates.lat, coordinates.lon] : [0, 0],
        coordinates ? 10 : 2
      );

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);

      // Add click handler for location selection
      mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        onLocationSelect(lat, lng);
      });
    }

    // Update marker position when coordinates change
    if (coordinates) {
      const { lat, lon } = coordinates;
      
      // Remove existing marker
      if (markerRef.current) {
        markerRef.current.remove();
      }

      // Create custom icon if weather data is available
      let icon = L.divIcon({
        className: 'weather-marker',
        html: weatherData ? `
          <div class="weather-marker-content">
            <img src="https://openweathermap.org/img/wn/${weatherData.icon}@2x.png" alt="${weatherData.description}" />
            <span class="weather-marker-temp">${Math.round(weatherData.temperature)}°</span>
          </div>
        ` : '<div class="default-marker"></div>',
        iconSize: [60, 60],
        iconAnchor: [30, 30]
      });

      // Add new marker
      markerRef.current = L.marker([lat, lon], { icon })
        .addTo(mapRef.current)
        .bindPopup(
          weatherData 
            ? `<div class="weather-popup">
                <img src="https://openweathermap.org/img/wn/${weatherData.icon}.png" alt="${weatherData.description}" />
                <div class="weather-popup-content">
                  <div class="weather-popup-temp">${Math.round(weatherData.temperature)}°</div>
                  <div class="weather-popup-desc">${weatherData.description}</div>
                </div>
              </div>`
            : 'Loading weather data...'
        )
        .openPopup();

      // Center map on marker
      mapRef.current.setView([lat, lon], mapRef.current.getZoom());
    }

    return () => {
      if (mapRef.current && !isVisible) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [coordinates, weatherData, isVisible, onLocationSelect]);

  return (
    <div className="weather-map-container">
      <div id="weather-map" className="weather-map"></div>
      <div className="map-instructions">
        <span className="map-icon">🎯</span>
        Click anywhere on the map to get weather information for that location
      </div>
    </div>
  );
};

export default WeatherMap; 