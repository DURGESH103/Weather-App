import React, { useState, useEffect } from 'react';
import { Coordinates } from '../types/Weather';

interface LocationDetailsProps {
  coordinates: Coordinates;
  isVisible: boolean;
  onClose: () => void;
}

interface LocationInfo {
  formatted_address?: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  latitude: number;
  longitude: number;
  loading: boolean;
  error: string | null;
}

const LocationDetails: React.FC<LocationDetailsProps> = ({ coordinates, isVisible, onClose }) => {
  const [locationInfo, setLocationInfo] = useState<LocationInfo>({
    latitude: coordinates.lat,
    longitude: coordinates.lon,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!isVisible) return;
    
    const fetchLocationDetails = async () => {
      setLocationInfo(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        // Use reverse geocoding to get location details
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${coordinates.lat}&lon=${coordinates.lon}&format=json`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch location details');
        }
        
        const data = await response.json();
        
        setLocationInfo({
          formatted_address: data.display_name,
          city: data.address.city || data.address.town || data.address.village,
          district: data.address.suburb || data.address.neighborhood,
          state: data.address.state,
          country: data.address.country,
          postal_code: data.address.postcode,
          latitude: coordinates.lat,
          longitude: coordinates.lon,
          loading: false,
          error: null
        });
      } catch (error) {
        console.error('Error fetching location details:', error);
        setLocationInfo(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to fetch location details'
        }));
      }
    };
    
    fetchLocationDetails();
  }, [coordinates, isVisible]);

  if (!isVisible) return null;

  return (
    <div className="location-details-overlay">
      <div className="location-details-container">
        <button className="close-button" onClick={onClose}>×</button>
        
        <div className="location-header">
          <h2>Location Details</h2>
          <div className="location-marker">📍</div>
        </div>
        
        {locationInfo.loading ? (
          <div className="location-loader">Loading location details...</div>
        ) : locationInfo.error ? (
          <div className="location-error">{locationInfo.error}</div>
        ) : (
          <div className="location-info">
            <div className="address-container">
              <h3>{locationInfo.city || 'Unknown location'}</h3>
              <p className="formatted-address">{locationInfo.formatted_address}</p>
            </div>
            
            <div className="location-details-grid">
              {locationInfo.district && (
                <div className="detail-item">
                  <span className="detail-label">District</span>
                  <span className="detail-value">{locationInfo.district}</span>
                </div>
              )}
              
              {locationInfo.city && (
                <div className="detail-item">
                  <span className="detail-label">City</span>
                  <span className="detail-value">{locationInfo.city}</span>
                </div>
              )}
              
              {locationInfo.state && (
                <div className="detail-item">
                  <span className="detail-label">State</span>
                  <span className="detail-value">{locationInfo.state}</span>
                </div>
              )}
              
              {locationInfo.country && (
                <div className="detail-item">
                  <span className="detail-label">Country</span>
                  <span className="detail-value">{locationInfo.country}</span>
                </div>
              )}
              
              {locationInfo.postal_code && (
                <div className="detail-item">
                  <span className="detail-label">Postal Code</span>
                  <span className="detail-value">{locationInfo.postal_code}</span>
                </div>
              )}
              
              <div className="detail-item">
                <span className="detail-label">Coordinates</span>
                <span className="detail-value">
                  {locationInfo.latitude.toFixed(6)}, {locationInfo.longitude.toFixed(6)}
                </span>
              </div>
            </div>
            
            <div className="map-container">
              <iframe
                title="Location Map"
                width="100%"
                height="250"
                frameBorder="0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${locationInfo.longitude - 0.01}%2C${locationInfo.latitude - 0.01}%2C${locationInfo.longitude + 0.01}%2C${locationInfo.latitude + 0.01}&layer=mapnik&marker=${locationInfo.latitude}%2C${locationInfo.longitude}`}
                style={{ borderRadius: '8px' }}
              ></iframe>
              <a 
                href={`https://www.openstreetmap.org/?mlat=${locationInfo.latitude}&mlon=${locationInfo.longitude}#map=15/${locationInfo.latitude}/${locationInfo.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="view-larger-map"
              >
                View Larger Map
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationDetails; 