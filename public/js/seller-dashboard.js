// ==========================================
// SELLER DASHBOARD
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadSellerStats();
    displayUserInfo();
});

// Display user info
function displayUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const nameElement = document.getElementById('sellerName');
    if (nameElement && user.fullname) {
        nameElement.textContent = user.fullname.split(' ')[0];
    }
}

// Load seller statistics
function loadSellerStats() {
    // Get sample data from localStorage or create new
    const sellerProducts = JSON.parse(localStorage.getItem('sellerProducts') || '[]');
    const sellerOrders = JSON.parse(localStorage.getItem('sellerOrders') || '[]');

    // Calculate stats
    const totalProducts = sellerProducts.length;
    const totalOrders = sellerOrders.length;
    const totalSales = sellerOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const pendingOrders = sellerOrders.filter(order => order.status === 'pending').length;

    // Update UI
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalSales').textContent = '₱' + totalSales.toFixed(2);
    document.getElementById('pendingOrders').textContent = pendingOrders;

    // Display recent orders
    displayRecentOrders(sellerOrders);
}

// Display recent orders
function displayRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No orders yet</td></tr>';
        return;
    }

    // Show last 5 orders
    const recentOrders = orders.slice(-5).reverse();

    tbody.innerHTML = recentOrders.map(order => `
        <tr>
            <td>${order.orderNumber || 'ORD-' + order.id}</td>
            <td>${order.buyerName || 'Customer'}</td>
            <td>${order.productName || 'Product'}</td>
            <td>${order.quantity || 1}</td>
            <td>₱${(order.total || 0).toFixed(2)}</td>
            <td><span class="status-badge ${order.status || 'pending'}">${(order.status || 'pending').toUpperCase()}</span></td>
            <td><a href="seller-orders.html" style="color: #10b981; text-decoration: none;">View</a></td>
        </tr>
    `).join('');
}

// Display user name in navigation
function displayUserName() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const sellerNameDisplay = document.getElementById('sellerNameDisplay');
    
    if (sellerNameDisplay && user.fullname) {
        sellerNameDisplay.textContent = user.fullname.split(' ')[0];
    }
}
