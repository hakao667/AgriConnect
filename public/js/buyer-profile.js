// ==========================================
// BUYER PROFILE - Profile Management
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
        document.getElementById('profileName').textContent = user.name || 'My Profile';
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
}

// Update profile
async function updateProfile() {
    const formData = {
        name: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        location: document.getElementById('location').value,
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
    const buyerNameDisplay = document.getElementById('buyerNameDisplay');
    
    if (buyerNameDisplay && user.name) {
        buyerNameDisplay.textContent = user.name.split(' ')[0];
    }
}
