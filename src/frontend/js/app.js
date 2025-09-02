class DigitalJournalApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.apiBaseUrl = '/api';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCurrentUser();
        this.showPage(this.currentPage);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page || e.target.closest('[data-page]').dataset.page;
                this.navigateToPage(page);
            });
        });

        // User dropdown
        const userProfile = document.querySelector('.user-profile');
        const userDropdown = document.querySelector('.user-dropdown');
        
        if (userProfile && userDropdown) {
            userProfile.addEventListener('click', () => {
                userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
            });

            document.addEventListener('click', (e) => {
                if (!userProfile.contains(e.target)) {
                    userDropdown.style.display = 'none';
                }
            });
        }

        // Modal close events
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-container')) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    async loadCurrentUser() {
        try {
            const response = await this.apiRequest('/auth/me');
            if (response.success) {
                this.currentUser = response.data;
                this.updateUserInterface();
            }
        } catch (error) {
            console.error('Failed to load user:', error);
        }
    }

    updateUserInterface() {
        if (this.currentUser) {
            const userName = document.querySelector('.user-name');
            const userAvatar = document.querySelector('.user-avatar');
            
            if (userName) userName.textContent = this.currentUser.name;
            if (userAvatar) userAvatar.src = this.currentUser.avatar || 'https://via.placeholder.com/40x40';
        }
    }

    navigateToPage(page) {
        this.showPage(page);
        this.updateNavigation(page);
        
        // Update URL without reload
        history.pushState({ page }, '', `#${page}`);
    }

    showPage(page) {
        // Hide all sections
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(page);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentPage = page;
            this.loadPageData(page);
        }
    }

    updateNavigation(activePage) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === activePage) {
                link.classList.add('active');
            }
        });
    }

    async loadPageData(page) {
        switch (page) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'projects':
                await this.loadProjectsData();
                break;
            case 'assignments':
                await this.loadAssignmentsData();
                break;
            case 'logs':
                await this.loadLogsData();
                break;
            case 'reports':
                await this.loadReportsData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            const [stats, activities] = await Promise.all([
                this.apiRequest('/dashboard/stats'),
                this.apiRequest('/dashboard/activities')
            ]);

            if (stats.success) {
                this.updateDashboardStats(stats.data);
            }

            if (activities.success) {
                this.updateRecentActivities(activities.data);
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    updateDashboardStats(stats) {
        const statCards = document.querySelectorAll('.stat-card');
        if (statCards.length >= 4) {
            statCards[0].querySelector('h3').textContent = stats.projects || 0;
            statCards[1].querySelector('h3').textContent = stats.assignments || 0;
            statCards[2].querySelector('h3').textContent = stats.logs || 0;
            statCards[3].querySelector('h3').textContent = stats.members || 0;
        }
    }

    updateRecentActivities(activities) {
        const activityContainer = document.querySelector('.activity-list');
        if (!activityContainer) return;

        activityContainer.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <i class="fas ${this.getActivityIcon(activity.type)}"></i>
                <div class="activity-content">
                    <p><strong>${activity.title}</strong></p>
                    <small>${this.formatTime(activity.created_at)}</small>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            'project_created': 'fa-plus-circle',
            'log_uploaded': 'fa-upload',
            'assignment_completed': 'fa-check-circle',
            'member_joined': 'fa-user-plus',
            'file_shared': 'fa-file-upload'
        };
        return icons[type] || 'fa-info-circle';
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
        
        return date.toLocaleDateString();
    }

    async apiRequest(endpoint, options = {}) {
        const defaultOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const token = localStorage.getItem('authToken');
        if (token) {
            defaultOptions.headers['Authorization'] = `Bearer ${token}`;
        }

        const config = { ...defaultOptions, ...options };
        
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        const response = await fetch(`${this.apiBaseUrl}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    getToastIcon(type) {
        const icons = {
            'success': 'fa-check-circle',
            'error': 'fa-exclamation-circle',
            'warning': 'fa-exclamation-triangle',
            'info': 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    showModal(content) {
        const modalContainer = document.getElementById('modal-container');
        if (modalContainer) {
            modalContainer.innerHTML = content;
            modalContainer.style.display = 'flex';
        }
    }

    closeModal() {
        const modalContainer = document.getElementById('modal-container');
        if (modalContainer) {
            modalContainer.style.display = 'none';
            modalContainer.innerHTML = '';
        }
    }

    handleError(error) {
        console.error('App Error:', error);
        this.showToast(error.message || 'An error occurred', 'error');
    }

    handleLogout() {
        localStorage.removeItem('authToken');
        window.location.href = '/login.html';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new DigitalJournalApp();
});

// Handle browser back/forward buttons
window.addEventListener('popstate', (e) => {
    if (e.state && e.state.page) {
        window.app.showPage(e.state.page);
        window.app.updateNavigation(e.state.page);
    }
});