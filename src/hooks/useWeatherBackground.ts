import { useEffect } from 'react';

const useWeatherBackground = (weatherCondition: string): void => {
  useEffect(() => {
    const body = document.body;
    
    // Remove any previous weather classes
    const weatherClasses = [
      'clear-sky',
      'few-clouds',
      'scattered-clouds',
      'broken-clouds',
      'shower-rain',
      'rain',
      'thunderstorm',
      'snow',
      'mist'
    ];
    
    weatherClasses.forEach(cls => body.classList.remove(cls));
    
    // Determine the appropriate class based on the weather condition
    if (!weatherCondition) return;
    
    const lowerCondition = weatherCondition.toLowerCase();
    
    if (lowerCondition.includes('clear')) {
      body.classList.add('clear-sky');
    } else if (lowerCondition.includes('few clouds')) {
      body.classList.add('few-clouds');
    } else if (lowerCondition.includes('scattered clouds')) {
      body.classList.add('scattered-clouds');
    } else if (lowerCondition.includes('broken clouds') || lowerCondition.includes('overcast')) {
      body.classList.add('broken-clouds');
    } else if (lowerCondition.includes('shower rain') || lowerCondition.includes('drizzle')) {
      body.classList.add('shower-rain');
    } else if (lowerCondition.includes('rain')) {
      body.classList.add('rain');
    } else if (lowerCondition.includes('thunderstorm')) {
      body.classList.add('thunderstorm');
    } else if (lowerCondition.includes('snow')) {
      body.classList.add('snow');
    } else if (lowerCondition.includes('mist') || lowerCondition.includes('fog') || lowerCondition.includes('haze')) {
      body.classList.add('mist');
    } else {
      // Default background if we can't determine the weather
      body.classList.add('clear-sky');
    }
  }, [weatherCondition]);
};

export default useWeatherBackground; 