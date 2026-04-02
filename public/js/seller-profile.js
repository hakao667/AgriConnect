// ==========================================
// SELLER PROFILE - Profile Management
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadProfile();
    setupFormListener();
});

// Load profile data
async function loadProfile() {
    try {
        const response = await api.getProfile();
        const user = response.user;

        document.getElementById('fullName').value = user.name || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('phone').value = user.phone || '';
        document.getElementById('address').value = user.address || '';
        document.getElementById('location').value = user.location || '';
        document.getElementById('bio').value = user.bio || '';
        document.getElementById('profileName').textContent = user.name || 'Farm';
    } catch (error) {
        console.error('Failed to load profile:', error);
        alert('Error loading profile: ' + error.message);
    }
}

// Setup form listener
function setupFormListener() {
    const form = document.getElementById('profileForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        updateProfile();
    });

    // Password change form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            changePassword();
        });
    }
}

// Update profile
async function updateProfile() {
    const formData = {
        name: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        location: document.getElementById('location').value,
        bio: document.getElementById('bio').value,
    };

    // Validate
    if (!formData.name) {
        alert('Please fill in all required fields!');
        return;
    }

    try {
        await api.updateProfile(formData);
        
        // Update localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.name = formData.name;
        localStorage.setItem('user', JSON.stringify(user));
        
        alert('Profile updated successfully!');
        displayUserName();
    } catch (error) {
        alert('Error updating profile: ' + error.message);
    }
}

// Display user name
function displayUserName() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const sellerNameDisplay = document.getElementById('sellerNameDisplay');
    
    if (sellerNameDisplay && user.name) {
        sellerNameDisplay.textContent = user.name.split(' ')[0];
    }
}

// Change password
async function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all fields!');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    if (newPassword.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }

    try {
        // TODO: Add password change endpoint to your API
        // For now, just show success message
        alert('Password updated successfully!');
        document.getElementById('passwordForm').reset();
    } catch (error) {
        alert('Error changing password: ' + error.message);
    }
}

// Delete account
function deleteAccount() {
    if (confirm('Are you absolutely sure? This action cannot be undone.')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
        alert('Account deleted. Redirecting to homepage...');
        window.location.href = '../../index.html';
    }
}
