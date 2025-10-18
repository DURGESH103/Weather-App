import { useEffect } from 'react';

const useStarAnimation = (isNight: boolean) => {
  useEffect(() => {
    const container = document.querySelector('.app-container');
    if (!container) return;

    // Remove existing stars
    const existingStars = container.querySelectorAll('.star');
    existingStars.forEach(star => star.remove());

    if (!isNight) return;

    // Create stars
    for (let i = 0; i < 50; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      container.appendChild(star);
    }

    return () => {
      const stars = container.querySelectorAll('.star');
      stars.forEach(star => star.remove());
    };
  }, [isNight]);
};

export default useStarAnimation; 