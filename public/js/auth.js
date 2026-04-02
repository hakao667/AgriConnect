// ==========================================
// AUTHENTICATION - Login & Signup
// ==========================================

// Handle Buyer Signup
document.getElementById('buyerSignupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('fullname').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        location: document.getElementById('city').value,
        password: document.getElementById('password').value,
    };

    // Validate passwords match
    if (formData.password !== document.getElementById('confirm-password').value) {
        alert('Passwords do not match!');
        return;
    }

    try {
        const response = await api.signupBuyer(formData);
        
        // Save token
        if (response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('userType', 'buyer');
        }

        alert('Signup successful! Redirecting to dashboard...');
        window.location.href = 'buyer-dashboard.html';
    } catch (error) {
        alert('Signup failed: ' + error.message);
    }
});

// Handle Buyer Login
document.getElementById('buyerLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await api.loginBuyer(email, password);
        
        // Save token and user data
        if (response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('userType', 'buyer');
        }

        alert('Login successful! Redirecting to dashboard...');
        window.location.href = 'buyer-dashboard.html';
    } catch (error) {
        alert('Login failed: ' + error.message);
    }
});

// Handle Seller Signup
document.getElementById('sellerSignupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('fullname').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        location: document.getElementById('city').value,
        password: document.getElementById('password').value,
    };

    // Validate passwords match
    if (formData.password !== document.getElementById('confirm-password').value) {
        alert('Passwords do not match!');
        return;
    }

    try {
        const response = await api.signupSeller(formData);
        
        // Save token
        if (response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('userType', 'seller');
        }

        alert('Signup successful! Redirecting to dashboard...');
        window.location.href = 'seller-dashboard.html';
    } catch (error) {
        alert('Signup failed: ' + error.message);
    }
});

// Handle Seller Login
document.getElementById('sellerLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await api.loginSeller(email, password);
        
        // Save token and user data
        if (response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('userType', 'seller');
        }

        alert('Login successful! Redirecting to dashboard...');
        window.location.href = 'seller-dashboard.html';
    } catch (error) {
        alert('Login failed: ' + error.message);
    }
});

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    localStorage.removeItem('cart');
    window.location.href = '../../index.html';
}

// Check authentication status
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        // Redirect to appropriate login page
        const currentPage = window.location.pathname;
        if (currentPage.includes('seller')) {
            window.location.href = 'seller-login.html';
        } else if (currentPage.includes('buyer')) {
            window.location.href = 'buyer-login.html';
        }
        return null;
    }

    return JSON.parse(user);
}

// Display user name in navigation
function displayUserName() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userNameDisplay = document.getElementById('userNameDisplay');
    const sellerNameDisplay = document.getElementById('sellerNameDisplay');
    
    if (userNameDisplay && user.fullname) {
        userNameDisplay.textContent = user.fullname.split(' ')[0];
    }
    if (sellerNameDisplay && user.fullname) {
        sellerNameDisplay.textContent = user.fullname.split(' ')[0];
    }
}

// Initialize authentication UI on page load
document.addEventListener('DOMContentLoaded', () => {
    displayUserName();
});
