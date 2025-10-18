import { useEffect } from 'react';

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

export const useTimeOfDayBackground = (timeOfDay: TimeOfDay) => {
  useEffect(() => {
    const appContainer = document.querySelector('.app-container');
    if (!appContainer) return;

    // Remove all existing time-based classes
    appContainer.classList.remove('morning-bg', 'day-bg', 'evening-bg', 'night-bg');
    
    // Add the appropriate class based on time of day
    appContainer.classList.add(`${timeOfDay}-bg`);
  }, [timeOfDay]);
}; 