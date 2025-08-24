class MoonPhaseTracker {
  constructor() {
    this.currentMoonImage = document.getElementById('currentMoonImage');
    this.currentPhaseName = document.getElementById('currentPhaseName');
    this.currentDate = document.getElementById('currentDate');
    this.illuminationElement = document.getElementById('illumination');
    this.moonAgeElement = document.getElementById('moonAge');
    this.toggleForecastBtn = document.getElementById('toggleForecast');
    this.forecast = document.getElementById('forecast');
    this.forecastGrid = document.getElementById('forecastGrid');
    this.audioToggle = document.getElementById('audioToggle');
    this.ambientAudio = document.getElementById('ambientAudio');
    
    this.isPlaying = false;
    this.forecastVisible = false;
    
    // NASA Moon Phase Images (placeholder URLs - replace with actual NASA textures)
    this.moonPhaseImages = {
      'New Moon': 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=400&fit=crop&crop=face',
      'Waxing Crescent': 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=400&h=400&fit=crop&crop=face',
      'First Quarter': 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400&h=400&fit=crop&crop=face',
      'Waxing Gibbous': 'https://images.unsplash.com/photo-1562003071-1b883650ab8b?w=400&h=400&fit=crop&crop=face',
      'Full Moon': 'https://images.unsplash.com/photo-1518107616985-bd48230d3b20?w=400&h=400&fit=crop&crop=face',
      'Waning Gibbous': 'https://images.unsplash.com/photo-1562003071-1b883650ab8b?w=400&h=400&fit=crop&crop=face',
      'Third Quarter': 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400&h=400&fit=crop&crop=face',
      'Waning Crescent': 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=400&h=400&fit=crop&crop=face'
    };
    
    this.init();
  }
  
  init() {
    this.updateCurrentPhase();
    this.setupEventListeners();
    this.setupParallaxEffect();
    this.preloadImages();
  }
  
  setupEventListeners() {
    this.toggleForecastBtn.addEventListener('click', () => this.toggleForecast());
    this.audioToggle.addEventListener('click', () => this.toggleAudio());
    
    // Handle audio loading
    this.ambientAudio.addEventListener('canplay', () => {
      console.log('Audio ready to play');
    });
    
    this.ambientAudio.addEventListener('error', (e) => {
      console.log('Audio loading error:', e);
    });
  }
  
  setupParallaxEffect() {
    let ticking = false;
    
    const updateParallax = () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.5;
      
      const stars = document.querySelectorAll('.stars');
      stars.forEach((star, index) => {
        const speed = (index + 1) * 0.3;
        star.style.transform = `translate3d(0, ${rate * speed}px, 0)`;
      });
      
      ticking = false;
    };
    
    const requestTick = () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', requestTick, { passive: true });
  }
  
  preloadImages() {
    Object.values(this.moonPhaseImages).forEach(url => {
      const img = new Image();
      img.src = url;
    });
  }
  
  getMoonPhase(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // Julian day calculation
    let a = Math.floor((14 - month) / 12);
    let y = year - a;
    let m = month + 12 * a - 3;
    
    let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    
    // Moon phase calculation
    let daysSinceNewMoon = (jd - 2451549.5) % 29.53058867;
    if (daysSinceNewMoon < 0) daysSinceNewMoon += 29.53058867;
    
    const illumination = Math.round((1 - Math.cos((daysSinceNewMoon / 29.53058867) * 2 * Math.PI)) * 50);
    const age = Math.round(daysSinceNewMoon);
    
    let phaseName;
    if (daysSinceNewMoon < 1.84566) {
      phaseName = 'New Moon';
    } else if (daysSinceNewMoon < 5.53699) {
      phaseName = 'Waxing Crescent';
    } else if (daysSinceNewMoon < 9.22831) {
      phaseName = 'First Quarter';
    } else if (daysSinceNewMoon < 12.91963) {
      phaseName = 'Waxing Gibbous';
    } else if (daysSinceNewMoon < 16.61096) {
      phaseName = 'Full Moon';
    } else if (daysSinceNewMoon < 20.30228) {
      phaseName = 'Waning Gibbous';
    } else if (daysSinceNewMoon < 23.99361) {
      phaseName = 'Third Quarter';
    } else {
      phaseName = 'Waning Crescent';
    }
    
    return {
      phase: phaseName,
      illumination: illumination,
      age: age,
      daysSinceNewMoon: daysSinceNewMoon
    };
  }
  
  updateCurrentPhase() {
    const now = new Date();
    const moonData = this.getMoonPhase(now);
    
    // Update current phase display
    this.currentPhaseName.textContent = moonData.phase;
    this.currentDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    this.illuminationElement.textContent = `${moonData.illumination}%`;
    this.moonAgeElement.textContent = `${moonData.age} days`;
    
    // Update moon image with transition effect
    this.updateMoonImage(this.currentMoonImage, moonData.phase);
  }
  
  updateMoonImage(imgElement, phase) {
    const newSrc = this.moonPhaseImages[phase];
    
    if (imgElement.src !== newSrc) {
      imgElement.style.opacity = '0.5';
      imgElement.style.transform = 'scale(0.9)';
      
      setTimeout(() => {
        imgElement.src = newSrc;
        imgElement.onload = () => {
          imgElement.style.opacity = '1';
          imgElement.style.transform = 'scale(1)';
        };
      }, 200);
    }
  }
  
  toggleForecast() {
    this.forecastVisible = !this.forecastVisible;
    
    if (this.forecastVisible) {
      this.showForecast();
      this.toggleForecastBtn.classList.add('active');
      this.toggleForecastBtn.querySelector('span').textContent = 'Hide Forecast';
    } else {
      this.hideForecast();
      this.toggleForecastBtn.classList.remove('active');
      this.toggleForecastBtn.querySelector('span').textContent = 'Next 7 Days';
    }
  }
  
  showForecast() {
    this.generateForecast();
    this.forecast.classList.remove('hidden');
    
    // Smooth scroll to forecast
    setTimeout(() => {
      this.forecast.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }
  
  hideForecast() {
    this.forecast.classList.add('hidden');
  }
  
  generateForecast() {
    this.forecastGrid.innerHTML = '';
    
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      const moonData = this.getMoonPhase(date);
      const forecastItem = this.createForecastItem(date, moonData, i);
      
      this.forecastGrid.appendChild(forecastItem);
    }
  }
  
  createForecastItem(date, moonData, dayIndex) {
    const item = document.createElement('div');
    item.className = 'forecast-item';
    item.style.animationDelay = `${dayIndex * 0.1}s`;
    
    const moonImg = document.createElement('img');
    moonImg.className = 'forecast-moon';
    moonImg.src = this.moonPhaseImages[moonData.phase];
    moonImg.alt = `${moonData.phase} on ${date.toDateString()}`;
    
    const dateElement = document.createElement('div');
    dateElement.className = 'forecast-date';
    dateElement.textContent = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    
    const phaseElement = document.createElement('div');
    phaseElement.className = 'forecast-phase';
    phaseElement.textContent = moonData.phase;
    
    const illuminationElement = document.createElement('div');
    illuminationElement.style.fontSize = '0.8rem';
    illuminationElement.style.color = 'var(--text-secondary)';
    illuminationElement.textContent = `${moonData.illumination}%`;
    
    item.appendChild(moonImg);
    item.appendChild(dateElement);
    item.appendChild(phaseElement);
    item.appendChild(illuminationElement);
    
    // Add hover effect
    item.addEventListener('mouseenter', () => {
      moonImg.style.transform = 'scale(1.1)';
      moonImg.style.filter = 'drop-shadow(0 0 25px rgba(168, 85, 247, 0.6))';
    });
    
    item.addEventListener('mouseleave', () => {
      moonImg.style.transform = 'scale(1)';
      moonImg.style.filter = 'drop-shadow(0 0 15px rgba(168, 85, 247, 0.3))';
    });
    
    return item;
  }
  
  toggleAudio() {
    const soundIcon = this.audioToggle.querySelector('.sound-icon');
    const muteIcon = this.audioToggle.querySelector('.mute-icon');
    
    if (this.isPlaying) {
      this.ambientAudio.pause();
      soundIcon.classList.add('hidden');
      muteIcon.classList.remove('hidden');
      this.isPlaying = false;
    } else {
      // Try to play audio
      const playPromise = this.ambientAudio.play();
      
      if (playPromise !== undefined) {
        playPromise.then(() => {
          soundIcon.classList.remove('hidden');
          muteIcon.classList.add('hidden');
          this.isPlaying = true;
        }).catch(error => {
          console.log('Audio play failed:', error);
          // Create a subtle notification for the user
          this.showAudioNotification();
        });
      }
    }
  }
  
  showAudioNotification() {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.textContent = 'Click to enable ambient space audio';
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: var(--card-bg);
      color: var(--text-primary);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      border: 1px solid var(--border-cosmic);
      backdrop-filter: blur(10px);
      font-size: 0.8rem;
      z-index: 1000;
      animation: fadeInUp 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Enhanced Star Field Effect
class StarField {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.numStars = 200;
    
    this.setupCanvas();
    this.createStars();
    this.animate();
    this.setupResize();
  }
  
  setupCanvas() {
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '-2';
    
    document.body.appendChild(this.canvas);
    this.resizeCanvas();
  }
  
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  setupResize() {
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.createStars();
    });
  }
  
  createStars() {
    this.stars = [];
    for (let i = 0; i < this.numStars; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.stars.forEach(star => {
      star.twinklePhase += star.twinkleSpeed;
      const twinkle = Math.sin(star.twinklePhase) * 0.5 + 0.5;
      
      this.ctx.globalAlpha = star.alpha * twinkle;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    
    requestAnimationFrame(() => this.animate());
  }
}

// Utility Functions
const utils = {
  formatDate: (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  },
  
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  preloadImage: (src) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = reject;
      img.src = src;
    });
  }
};

// Performance monitoring
const performance_monitor = {
  startTime: Date.now(),
  
  logLoadTime: () => {
    const loadTime = Date.now() - performance_monitor.startTime;
    console.log(`App loaded in ${loadTime}ms`);
  },
  
  measureRender: (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    console.log(`${name} rendered in ${end - start}ms`);
  }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  // Initialize moon phase tracker
  const moonTracker = new MoonPhaseTracker();
  
  // Initialize enhanced star field
  if (window.innerWidth > 768) { // Only on larger screens for performance
    new StarField();
  }
  
  // Log performance
  performance_monitor.logLoadTime();
  
  // Add loading state management
  document.body.classList.add('loaded');
  
  // Add service worker for offline functionality (optional)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => console.log('SW registered'))
        .catch(error => console.log('SW registration failed'));
    });
  }
  
  // Handle visibility change for performance optimization
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Pause animations when tab is not visible
      document.body.classList.add('hidden');
    } else {
      document.body.classList.remove('hidden');
    }
  });
});

// Error handling
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});