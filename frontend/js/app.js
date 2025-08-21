import authManager from './auth.js';
import propertyManager from './properties.js';

// Main application initialization
class App {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupModals();
    this.checkAuthStatus();
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        if (link.getAttribute('href') === '#login') {
          e.preventDefault();
          authManager.openAuthModal();
        }
      });
    });

    // Mobile navigation
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
      });
    }

    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        if (this.getAttribute('href') !== '#login') {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
          }
        }
      });
    });
  }

  setupModals() {
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
      }
    });

    // Close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
      closeBtn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) {
          modal.style.display = 'none';
        }
      });
    });

    // Auth tabs
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    
    if (loginTab && registerTab) {
      loginTab.addEventListener('click', () => this.switchAuthTab('login'));
      registerTab.addEventListener('click', () => this.switchAuthTab('register'));
    }
  }

  switchAuthTab(tab) {
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginContainer = document.getElementById('login-form-container');
    const registerContainer = document.getElementById('register-form-container');

    if (tab === 'login') {
      loginTab.classList.add('active');
      registerTab.classList.remove('active');
      loginContainer.classList.add('active');
      registerContainer.classList.remove('active');
    } else {
      loginTab.classList.remove('active');
      registerTab.classList.add('active');
      loginContainer.classList.remove('active');
      registerContainer.classList.add('active');
    }
  }

  checkAuthStatus() {
    // Update UI based on auth status
    authManager.checkAuthStatus();
  }
}

// Initialize the application
const app = new App();

// Export for global access
window.authManager = authManager;
window.propertyManager = propertyManager;
window.app = app;

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    authManager.checkAuthStatus();
  }
});
