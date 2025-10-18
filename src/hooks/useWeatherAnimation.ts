import { useEffect } from 'react';

const useWeatherAnimation = (weatherDescription: string) => {
  useEffect(() => {
    const container = document.querySelector('.app-container');
    if (!container) return;

    // Remove existing weather elements
    const existingElements = container.querySelectorAll('.weather-element');
    existingElements.forEach(element => element.remove());

    // Create weather elements based on description
    const createWeatherElements = () => {
      if (weatherDescription.toLowerCase().includes('rain')) {
        for (let i = 0; i < 20; i++) {
          const drop = document.createElement('div');
          drop.className = 'weather-element rain-drop';
          drop.style.left = `${Math.random() * 100}%`;
          drop.style.animationDelay = `${Math.random() * 2}s`;
          container.appendChild(drop);
        }
      } else if (weatherDescription.toLowerCase().includes('snow')) {
        for (let i = 0; i < 30; i++) {
          const snowflake = document.createElement('div');
          snowflake.className = 'weather-element snowflake';
          snowflake.style.left = `${Math.random() * 100}%`;
          snowflake.style.animationDelay = `${Math.random() * 3}s`;
          container.appendChild(snowflake);
        }
      } else if (weatherDescription.toLowerCase().includes('fog')) {
        const fog = document.createElement('div');
        fog.className = 'weather-element fog';
        container.appendChild(fog);
      }
    };

    createWeatherElements();

    return () => {
      const elements = container.querySelectorAll('.weather-element');
      elements.forEach(element => element.remove());
    };
  }, [weatherDescription]);
};

export default useWeatherAnimation; 