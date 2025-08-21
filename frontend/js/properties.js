import { propertiesAPI, apiUtils } from './api.js';
import authManager from './auth.js';

class PropertyManager {
  constructor() {
    this.properties = [];
    this.currentProperty = null;
    this.filters = {
      location: '',
      minPrice: 0,
      maxPrice: 10000000,
      bedrooms: 0,
      bathrooms: 0,
      type: 'all'
    };
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadProperties();
  }

  setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('property-search');
    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(this.handleSearch.bind(this), 300));
    }

    // Filter functionality
    const filterForm = document.getElementById('filter-form');
    if (filterForm) {
      filterForm.addEventListener('submit', this.handleFilter.bind(this));
    }

    // Property form
    const propertyForm = document.getElementById('property-form');
    if (propertyForm) {
      propertyForm.addEventListener('submit', this.handlePropertySubmit.bind(this));
    }
  }

  async loadProperties(filters = {}) {
    try {
      this.showLoading();
      const response = await propertiesAPI.getAll(filters);
      this.properties = response.properties || response;
      this.renderProperties();
    } catch (error) {
      console.error('Error loading properties:', error);
      this.showError('Failed to load properties');
    } finally {
      this.hideLoading();
    }
  }

  renderProperties() {
    const container = document.getElementById('properties-container');
    if (!container) return;

    if (this.properties.length === 0) {
      container.innerHTML = `
        <div class="no-properties">
          <i class="fas fa-home"></i>
          <h3>No properties found</h3>
          <p>Try adjusting your search criteria</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.properties.map(property => this.createPropertyCard(property)).join('');
    
    // Add click handlers
    container.querySelectorAll('.property-card').forEach(card => {
      card.addEventListener('click', () => {
        const propertyId = card.dataset.id;
        this.showPropertyDetails(propertyId);
      });
    });
  }

  createPropertyCard(property) {
    return `
      <div class="property-card" data-id="${property._id}">
        <div class="property-image">
          <img src="${property.images?.[0] || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'}" 
               alt="${property.title}">
          <div class="property-badge">${property.verified ? 'Verified' : 'Unverified'}</div>
        </div>
        <div class="property-info">
          <h3>${property.title}</h3>
          <p class="location"><i class="fas fa-map-marker-alt"></i> ${property.location}</p>
          <p class="price">${apiUtils.formatPrice(property.price)}</p>
          <div class="property-stats">
            <span><i class="fas fa-bed"></i> ${property.bedrooms} Beds</span>
            <span><i class="fas fa-bath"></i> ${property.bathrooms} Baths</span>
            <span><i class="fas fa-ruler-combined"></i> ${property.area} sq ft</span>
          </div>
          <div class="property-actions">
            ${authManager.currentUser ? `
              <button class="btn btn-primary" onclick="propertyManager.contactSeller('${property._id}')">
                Contact Seller
              </button>
            ` : `
              <button class="btn btn-secondary" onclick="authManager.openAuthModal('login')">
                Login to Contact
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  async showPropertyDetails(propertyId) {
    try {
      this.currentProperty = await propertiesAPI.getById(propertyId);
      this.renderPropertyDetails();
    } catch (error) {
      console.error('Error loading property details:', error);
      this.showError('Failed to load property details');
    }
  }

  renderPropertyDetails() {
    const modal = document.getElementById('property-modal');
    if (!modal || !this.currentProperty) return;

    const property = this.currentProperty;
    
    modal.innerHTML = `
      <div class="modal-content">
        <span class="close">&times;</span>
        <div class="property-details">
          <div class="property-gallery">
            ${property.images?.map(img => `<img src="${img}" alt="${property.title}">`).join('') || ''}
          </div>
          <div class="property-info-detailed">
            <h2>${property.title}</h2>
            <p class="location"><i class="fas fa-map-marker-alt"></i> ${property.location}</p>
            <p class="price">${apiUtils.formatPrice(property.price)}</p>
            
            <div class="property-specs">
              <div class="spec">
                <i class="fas fa-bed"></i>
                <span>${property.bedrooms} Bedrooms</span>
              </div>
              <div class="spec">
                <i class="fas fa-bath"></i>
                <span>${property.bathrooms} Bathrooms</span>
              </div>
              <div class="spec">
                <i class="fas fa-ruler-combined"></i>
                <span>${property.area} sq ft</span>
              </div>
              <div class="spec">
                <i class="fas fa-calendar"></i>
                <span>Built ${property.yearBuilt}</span>
              </div>
            </div>

            <div class="property-description">
              <h3>Description</h3>
              <p>${property.description}</p>
            </div>

            <div class="property-features">
              <h3>Features</h3>
              <ul>
                ${property.features?.map(feature => `<li>${feature}</li>`).join('') || ''}
              </ul>
            </div>

            <div class="property-actions">
              ${authManager.currentUser ? `
                <button class="btn btn-primary" onclick="propertyManager.contactSeller('${property._id}')">
                  Contact Seller
                </button>
                ${authManager.currentUser._id === property.sellerId ? `
                  <button class="btn btn-secondary" onclick="propertyManager.editProperty('${property._id}')">
                    Edit Property
                  </button>
                ` : ''}
              ` : `
                <button class="btn btn-secondary" onclick="authManager.openAuthModal('login')">
                  Login to Contact
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.style.display = 'block';
    
    // Close modal
    modal.querySelector('.close').addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  async handleSearch(e) {
    const query = e.target.value.trim();
    if (query.length > 2) {
      await this.loadProperties({ search: query });
    } else if (query.length === 0) {
      await this.loadProperties();
    }
  }

  async handleFilter(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const filters = {
      location: formData.get('location'),
      minPrice: formData.get('minPrice'),
      maxPrice: formData.get('maxPrice'),
      bedrooms: formData.get('bedrooms'),
      bathrooms: formData.get('bathrooms'),
      type: formData.get('type'),
    };

    // Remove empty values
    Object.keys(filters).forEach(key => {
      if (!filters[key] || filters[key] === 'all') {
        delete filters[key];
      }
    });

    await this.loadProperties(filters);
  }

  async handlePropertySubmit(e) {
    e.preventDefault();
    
    if (!authManager.currentUser) {
      authManager.openAuthModal('login');
      return;
    }

    const formData = new FormData(e.target);
    const propertyData = {
      title: formData.get('title'),
      description: formData.get('description'),
      price: parseInt(formData.get('price')),
      location: formData.get('location'),
      bedrooms: parseInt(formData.get('bedrooms')),
      bathrooms: parseInt(formData.get('bathrooms')),
      area: parseInt(formData.get('area')),
      yearBuilt: parseInt(formData.get('yearBuilt')),
      type: formData.get('type'),
      features: formData.get('features').split(',').map(f => f.trim()),
      images: formData.get('images').split(',').map(url => url.trim()),
    };

    try {
      this.showLoading();
      await propertiesAPI.create(propertyData);
      this.showMessage('Property added successfully!', 'success');
      e.target.reset();
      await this.loadProperties();
    } catch (error) {
      console.error('Error adding property:', error);
      this.showMessage('Failed to add property', 'error');
    } finally {
      this.hideLoading();
    }
  }

  contactSeller(propertyId) {
    if (!authManager.currentUser) {
      authManager.openAuthModal('login');
      return;
    }

    // Implement contact functionality
    alert('Contact seller functionality will be implemented');
  }

  editProperty(propertyId) {
    // Implement edit functionality
    alert('Edit property functionality will be implemented');
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  showLoading() {
    const container = document.getElementById('properties-container');
    if (container) {
      container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading properties...</div>';
    }
  }

  hideLoading() {
    // Loading is replaced by actual content
  }

  showError(message) {
    const container = document.getElementById('properties-container');
    if (container) {
      container.innerHTML = `<div class="error">${message}</div>`;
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
}

// Initialize property manager
const propertyManager = new PropertyManager();

// Export for use in other modules
export default propertyManager;
