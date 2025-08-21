import { authAPI, apiUtils } from './api.js';

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    this.checkAuthStatus();
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }

    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', this.handleRegister.bind(this));
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', this.handleLogout.bind(this));
    }
  }

  async checkAuthStatus() {
    if (apiUtils.isAuthenticated()) {
      try {
        const user = await authAPI.getProfile();
        this.currentUser = user;
        this.updateUI();
      } catch (error) {
        console.error('Auth check failed:', error);
        this.logout();
      }
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      this.showLoading('login');
      const response = await authAPI.login(email, password);
      
      apiUtils.saveToken(response.token);
      this.currentUser = response.user;
      
      this.showMessage('Login successful!', 'success');
      this.updateUI();
      
      // Close modal and redirect
      this.closeAuthModal();
      window.location.hash = '#properties';
      
    } catch (error) {
      this.showMessage(error.message || 'Login failed', 'error');
    } finally {
      this.hideLoading('login');
    }
  }

  async handleRegister(e) {
    e.preventDefault();
    
    const userData = {
      name: document.getElementById('register-name').value,
      email: document.getElementById('register-email').value,
      password: document.getElementById('register-password').value,
      phone: document.getElementById('register-phone').value,
    };

    // Validate password match
    const confirmPassword = document.getElementById('register-confirm-password').value;
    if (userData.password !== confirmPassword) {
      this.showMessage('Passwords do not match', 'error');
      return;
    }

    try {
      this.showLoading('register');
      const response = await authAPI.register(userData);
      
      apiUtils.saveToken(response.token);
      this.currentUser = response.user;
      
      this.showMessage('Registration successful!', 'success');
      this.updateUI();
      
      // Close modal and redirect
      this.closeAuthModal();
      window.location.hash = '#properties';
      
    } catch (error) {
      this.showMessage(error.message || 'Registration failed', 'error');
    } finally {
      this.hideLoading('register');
    }
  }

  handleLogout() {
    this.logout();
    this.showMessage('Logged out successfully', 'success');
    window.location.hash = '#home';
  }

  logout() {
    apiUtils.removeToken();
    this.currentUser = null;
    this.updateUI();
  }

  updateUI() {
    const loginBtn = document.querySelector('.login-btn');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (this.currentUser) {
      // User is logged in
      if (loginBtn) loginBtn.style.display = 'none';
      if (userMenu) {
        userMenu.style.display = 'block';
        if (userName) userName.textContent = this.currentUser.name;
      }
    } else {
      // User is logged out
      if (loginBtn) loginBtn.style.display = 'block';
      if (userMenu) userMenu.style.display = 'none';
    }
  }

  showLoading(formType) {
    const button = document.querySelector(`#${formType}-form button[type="submit"]`);
    if (button) {
      button.disabled = true;
      button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    }
  }

  hideLoading(formType) {
    const button = document.querySelector(`#${formType}-form button[type="submit"]`);
    if (button) {
      button.disabled = false;
      button.innerHTML = formType === 'login' ? 'Login' : 'Register';
    }
  }

  showMessage(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
      alertDiv.remove();
    }, 5000);
  }

  closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  openAuthModal(mode = 'login') {
    const modal = document.getElementById('auth-modal');
    if (modal) {
      modal.style.display = 'block';
      
      // Switch to login/register tab
      const loginTab = document.getElementById('login-tab');
      const registerTab = document.getElementById('register-tab');
      
      if (mode === 'login') {
        loginTab.click();
      } else {
        registerTab.click();
      }
    }
  }
}

// Initialize auth manager
const authManager = new AuthManager();

// Export for use in other modules
export default authManager;
