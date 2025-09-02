class AuthManager {
    constructor() {
        this.token = localStorage.getItem('authToken');
        this.currentUser = null;
        this.init();
    }

    init() {
        if (this.token) {
            this.validateToken();
        }
    }

    async login(email, password) {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                this.token = data.data.token;
                this.currentUser = data.data.user;
                localStorage.setItem('authToken', this.token);
                
                // Update UI
                this.updateUserInterface();
                
                // Redirect to dashboard
                window.location.href = '/';
                
                return { success: true, user: this.currentUser };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    }

    async register(userData) {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (data.success) {
                this.token = data.data.token;
                this.currentUser = data.data.user;
                localStorage.setItem('authToken', this.token);
                
                // Update UI
                this.updateUserInterface();
                
                // Redirect to dashboard
                window.location.href = '/';
                
                return { success: true, user: this.currentUser };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Registration failed. Please try again.' };
        }
    }

    async validateToken() {
        try {
            const response = await fetch('/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                this.currentUser = data.data;
                return true;
            } else {
                this.logout();
                return false;
            }
        } catch (error) {
            console.error('Token validation error:', error);
            this.logout();
            return false;
        }
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('authToken');
        
        // Redirect to login
        window.location.href = '/login.html';
    }

    updateUserInterface() {
        const userName = document.querySelector('.user-name');
        const userAvatar = document.querySelector('.user-avatar');
        
        if (userName && this.currentUser) {
            userName.textContent = this.currentUser.name;
        }
        
        if (userAvatar && this.currentUser) {
            userAvatar.src = this.currentUser.avatar || 'https://via.placeholder.com/40x40';
        }
    }

    isAuthenticated() {
        return !!this.token;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }
}

// Global auth instance
window.authManager = new AuthManager();