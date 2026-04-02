// ==========================================
// MAIN - Homepage & Global Functions
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    setupLoginRedirect();
});

// Setup login button redirect
function setupLoginRedirect() {
    const loginBtn = document.querySelector('.btn-login');
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Show dropdown or modal to choose buyer or seller login
            showLoginModal();
        });
    }
}

// Show login/signup options modal
function showLoginModal() {
    const modal = document.createElement('div');
    modal.id = 'loginModal';
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <span class="close" onclick="closeLoginModal()">&times;</span>
            <h2 style="text-align: center; margin-bottom: 2rem;">AgriConnect</h2>
            <p style="text-align: center; color: #6b7280; margin-bottom: 2rem;">Choose how you want to continue</p>
            
            <div style="display: grid; gap: 1rem; margin-bottom: 2rem;">
                <div style="border: 2px solid #e5e7eb; border-radius: 0.5rem; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="goToBuyerLogin()">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🛒</div>
                    <h4>Login as Buyer</h4>
                    <p style="font-size: 0.875rem; color: #6b7280; margin: 0;">Shop farm products</p>
                </div>
                
                <div style="border: 2px solid #e5e7eb; border-radius: 0.5rem; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="goToSellerLogin()">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">👨‍🌾</div>
                    <h4>Login as Seller</h4>
                    <p style="font-size: 0.875rem; color: #6b7280; margin: 0;">Manage your products</p>
                </div>
            </div>

            <p style="text-align: center; color: #6b7280; font-size: 0.875rem;">
                Don't have an account? <br>
                <a href="public/buyer-signup.html" style="color: #10b981; font-weight: 500;">Sign up as buyer</a> or 
                <a href="public/seller-signup.html" style="color: #10b981; font-weight: 500;">Sign up as seller</a>
            </p>
        </div>
    `;

    document.body.appendChild(modal);
}

// Go to buyer login
function goToBuyerLogin() {
    window.location.href = 'public/buyer-login.html';
}

// Go to seller login
function goToSellerLogin() {
    window.location.href = 'public/seller-login.html';
}

// Close login modal
function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.remove();
    }
}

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
        // Redirect to appropriate login page if accessing protected pages
        const currentPage = window.location.pathname;
        if (currentPage.includes('seller') && !currentPage.includes('signup') && !currentPage.includes('login')) {
            window.location.href = 'seller-login.html';
        } else if (currentPage.includes('buyer') && !currentPage.includes('signup') && !currentPage.includes('login')) {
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

// Update cart count on load
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});
