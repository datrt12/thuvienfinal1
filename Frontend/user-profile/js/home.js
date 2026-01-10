/**
 * HOME PAGE JAVASCRIPT - User Profile
 * Main functionality for the library homepage
 */

// Wait for DOM to be loaded
document.addEventListener('DOMContentLoaded', function() {
  initializeAnimations();
  initializeCounter();
  initializeNavigation();
  initializeSmoothScroll();
});

/**
 * Initialize scroll animations
 */
function initializeAnimations() {
  // Intersection Observer for fade-in animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe elements for animation
  const animateElements = document.querySelectorAll('.feature-card, .service-card, .stat-item');
  animateElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

/**
 * Add animation class when element comes into view
 */
document.addEventListener('DOMContentLoaded', function() {
  const style = document.createElement('style');
  style.textContent = `
    .animate-in {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);
});

/**
 * Initialize counter animation for stats
 */
function initializeCounter() {
  const counterElements = document.querySelectorAll('.stat__number');
  const observerOptions = {
    threshold: 0.5
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        entry.target.classList.add('counted');
        animateCounter(entry.target);
      }
    });
  }, observerOptions);

  counterElements.forEach(el => {
    counterObserver.observe(el);
  });
}

/**
 * Animate counter from 0 to target value
 */
function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-count'));
  const duration = 2000; // 2 seconds
  const step = target / (duration / 16); // 60fps
  let current = 0;

  const updateCounter = () => {
    current += step;
    if (current < target) {
      element.textContent = Math.floor(current).toLocaleString('vi-VN');
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target.toLocaleString('vi-VN');
    }
  };

  updateCounter();
}

/**
 * Initialize navigation functionality
 */
function initializeNavigation() {
  // Mobile menu toggle (if needed in future)
  const mobileMenuToggle = document.querySelector('[data-mobile-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      mobileMenuToggle.classList.toggle('active');
    });
  }

  // Active navigation link highlighting
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav_link[href^="#"]');

  function updateActiveNavLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 100;
      const sectionId = section.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('is-active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('is-active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNavLink);
  updateActiveNavLink(); // Initial call
}

/**
 * Initialize smooth scrolling for anchor links
 */
function initializeSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      
      // Skip if it's just "#"
      if (href === '#') return;

      const targetElement = document.querySelector(href);
      
      if (targetElement) {
        e.preventDefault();
        
        const headerHeight = document.querySelector('.nav')?.offsetHeight || 0;
        const targetPosition = targetElement.offsetTop - headerHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Update URL without triggering scroll
        history.pushState(null, null, href);
      }
    });
  });
}

/**
 * Parallax effect for hero section (optional)
 */
function initializeParallax() {
  const heroSection = document.querySelector('.hero');
  if (!heroSection) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    
    if (heroSection) {
      heroSection.style.transform = `translateY(${rate}px)`;
    }
  });
}

// Initialize parallax on desktop only
if (window.innerWidth > 768) {
  initializeParallax();
}

/**
 * Handle window resize
 */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Re-initialize parallax on resize
    if (window.innerWidth > 768) {
      initializeParallax();
    }
  }, 250);
});

/**
 * Add loading states for buttons
 */
document.addEventListener('DOMContentLoaded', function() {
  const buttons = document.querySelectorAll('.btn');
  
  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      // Skip if it's an anchor link
      if (this.tagName === 'A' && this.getAttribute('href')) {
        return;
      }

      // Add loading state for form buttons
      if (this.type === 'submit') {
        const originalText = this.innerHTML;
        this.innerHTML = '<span class="spinner"></span> Đang xử lý...';
        this.disabled = true;

        // Reset after 3 seconds (in case form doesn't submit)
        setTimeout(() => {
          this.innerHTML = originalText;
          this.disabled = false;
        }, 3000);
      }
    });
  });
});

/**
 * Add spinner styles
 */
const spinnerStyles = `
  .spinner {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 1s ease-in-out infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = spinnerStyles;
document.head.appendChild(styleSheet);

/**
 * Form validation helper (for future forms)
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePhone(phone) {
  const re = /^[0-9]{10,11}$/;
  return re.test(phone);
}

/**
 * Show notification helper
 */
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification--${type}`;
  notification.textContent = message;

  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'success' ? 'var(--color-success)' : 
                  type === 'error' ? 'var(--color-error)' : 
                  type === 'warning' ? 'var(--color-warning)' : 'var(--color-info)'};
    color: white;
    border-radius: 8px;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
  `;

  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

/**
 * Track page analytics (placeholder)
 */
function trackPageView() {
  // This would integrate with Google Analytics or similar
  console.log('Page view tracked:', window.location.pathname);
}

function trackEvent(eventName, properties = {}) {
  // This would track user interactions
  console.log('Event tracked:', eventName, properties);
}

// Track page load
trackPageView();

// Track button clicks
document.addEventListener('click', function(e) {
  if (e.target.matches('.btn')) {
    trackEvent('button_click', {
      button_text: e.target.textContent.trim(),
      button_type: e.target.className
    });
  }
});

/**
 * Performance monitoring
 */
window.addEventListener('load', function() {
  // Log page load performance
  const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
  console.log(`Page loaded in ${loadTime}ms`);
});

/**
 * Service Worker registration (for PWA support in future)
 */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    // Uncomment when service worker is available
    // navigator.serviceWorker.register('/sw.js')
    //   .then(registration => console.log('SW registered'))
    //   .catch(error => console.log('SW registration failed'));
  });
}
