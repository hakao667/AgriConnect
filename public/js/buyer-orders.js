// ==========================================
// BUYER ORDERS
// ==========================================

let allOrders = [];
let currentFilter = 'all';
let refreshInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadOrders();
    
    // Auto-refresh orders every 30 seconds
    refreshInterval = setInterval(loadOrders, 30000);
});

// Clean up interval when leaving page
window.addEventListener('beforeunload', () => {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});

// Load orders from API
async function loadOrders() {
    try {
        // Try to load from API first
        const response = await api.getBuyerOrders();
        
        if (response && response.orders && response.orders.length > 0) {
            allOrders = response.orders.map(order => ({
                id: order._id,
                orderNumber: order._id.substring(0, 8).toUpperCase(),
                total: order.totalPrice,
                status: order.status || 'pending',
                orderDate: order.createdAt,
                items: order.items || [],
                deliveryAddress: order.deliveryAddress
            }));
        } else {
            // Fallback to localStorage if API returns empty
            allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        }
    } catch (error) {
        console.warn('Failed to load orders from API, using localStorage:', error);
        // Fallback to localStorage
        allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    }
    
    if (allOrders.length === 0) {
        document.getElementById('ordersEmpty').style.display = 'block';
        document.getElementById('ordersList').style.display = 'none';
        return;
    }

    document.getElementById('ordersEmpty').style.display = 'none';
    document.getElementById('ordersList').style.display = 'block';
    
    filterOrders('all');
}

// Filter orders
function filterOrders(status) {
    currentFilter = status;
    
    // Update button states
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Find and activate the corresponding button
    const activeBtn = document.querySelector(`[data-status="${status}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    let filteredOrders = allOrders;
    
    if (status !== 'all') {
        filteredOrders = allOrders.filter(order => order.status === status);
    }

    displayOrdersList(filteredOrders);
}

// Display orders list
function displayOrdersList(ordersToDisplay) {
    const container = document.getElementById('ordersList');
    
    if (ordersToDisplay.length === 0) {
        container.innerHTML = '<div class="empty-state">No orders found</div>';
        return;
    }

    container.innerHTML = ordersToDisplay.map(order => {
        const status = order.status || 'pending';
        const statusLabels = {
            'pending': '📋 Pending',
            'confirmed': '✔️ Confirmed',
            'shipped': '🚚 Shipped',
            'delivered': '📦 Delivered',
            'cancelled': '❌ Cancelled'
        };
        
        return `
            <div class="order-card" style="background: white; padding: 1.5rem; margin-bottom: 1rem; border-radius: 0.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); cursor: pointer; border-left: 4px solid ${getStatusColor(status)};" onclick="openOrderModal('${order.orderNumber}')">
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr; gap: 1rem; align-items: center;">
                    <div>
                        <p style="font-size: 0.875rem; color: #6b7280;">Order Number</p>
                        <p style="font-weight: bold;">${order.orderNumber}</p>
                    </div>
                    <div>
                        <p style="font-size: 0.875rem; color: #6b7280;">Order Date</p>
                        <p style="font-weight: bold;">${new Date(order.orderDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                        <p style="font-size: 0.875rem; color: #6b7280;">Items</p>
                        <p style="font-weight: bold;">${order.items.length} item(s)</p>
                    </div>
                    <div>
                        <p style="font-size: 0.875rem; color: #6b7280;">Total Amount</p>
                        <p style="font-weight: bold;">₱${(order.total || 0).toFixed(2)}</p>
                    </div>
                    <div>
                        <span class="status-badge ${status}">${statusLabels[status]}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Get color for status
function getStatusColor(status) {
    const colors = {
        'pending': '#fbbf24',     // amber
        'confirmed': '#60a5fa',   // blue
        'shipped': '#8b5cf6',     // purple
        'delivered': '#10b981',   // green
        'cancelled': '#ef4444'    // red
    };
    return colors[status] || '#6b7280';
}

// Open order details modal
function openOrderModal(orderNumber) {
    const order = allOrders.find(o => o.orderNumber === orderNumber);
    if (!order) return;

    const status = order.status || 'pending';

    document.getElementById('detailOrderNumber').textContent = order.orderNumber;
    document.getElementById('detailOrderDate').textContent = new Date(order.orderDate).toLocaleDateString();
    
    // Calculate estimated delivery date (7 days from order date)
    const deliveryDate = new Date(order.orderDate);
    deliveryDate.setDate(deliveryDate.getDate() + 7);
    document.getElementById('detailEstimatedDelivery').textContent = deliveryDate.toLocaleDateString();
    
    document.getElementById('detailDeliveryAddress').textContent = order.deliveryAddress || 'N/A';

    // Generate tracking timeline
    generateTrackingTimeline(status, order.orderDate);

    const itemsHtml = order.items.map(item => `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; padding: 0.75rem; border-bottom: 1px solid #e5e7eb;">
            <span><strong>${item.productId?.name || 'Product'}</strong></span>
            <span>Qty: ${item.quantity}</span>
            <span>₱${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    document.getElementById('detailOrderItems').innerHTML = itemsHtml;
    document.getElementById('detailOrderTotal').textContent = '₱' + (order.total || 0).toFixed(2);

    document.getElementById('orderDetailsModal').classList.add('show');
}

// Generate tracking timeline
function generateTrackingTimeline(currentStatus, orderDate) {
    const statuses = [
        { key: 'pending', label: '📋 Order Placed', description: 'Your order has been received' },
        { key: 'confirmed', label: '✔️ Confirmed', description: 'Seller confirmed your order' },
        { key: 'shipped', label: '🚚 Shipped', description: 'Your order is on the way' },
        { key: 'delivered', label: '📦 Delivered', description: 'Order delivered successfully' }
    ];

    const statusOrder = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(currentStatus);

    const timelineHtml = statuses.map((step, index) => {
        let stepState = 'pending';
        if (index < currentIndex) {
            stepState = 'completed';
        } else if (index === currentIndex) {
            stepState = 'active';
        }

        // Calculate the date for each status
        let stepDate = new Date(orderDate);
        stepDate.setDate(stepDate.getDate() + index * 2); // Each step is ~2 days apart

        const dateStr = stepDate.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });

        return `
            <div class="timeline-step ${stepState}">
                <div class="step-connector"></div>
                <div class="step-marker">
                    ${index + 1}
                </div>
                <div class="step-content">
                    <div class="step-title">${step.label}</div>
                    <div class="step-date">${step.description}</div>
                    <div class="step-date" style="margin-top: 0.25rem; font-size: 0.8em; color: #9ca3af;">
                        ${stepState === 'completed' ? 'Completed on ' + dateStr : 
                          stepState === 'active' ? 'Currently in progress' : 
                          'Pending'}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById('trackingTimeline').innerHTML = timelineHtml;
}

// Add status update notification
function showTrackingNotification(orderNumber, newStatus) {
    const statusMessages = {
        'pending': '🎉 Your order has been placed successfully!',
        'confirmed': '✅ Seller confirmed your order and is preparing to ship it.',
        'shipped': '🚚 Great news! Your order is on the way to you.',
        'delivered': '📦 Your order has been delivered! Thank you for your purchase.'
    };

    console.log(`Order ${orderNumber} status updated to: ${newStatus}`);
    console.log(statusMessages[newStatus] || 'Order status updated');
}

// Close order modal
function closeOrderModal() {
    document.getElementById('orderDetailsModal').classList.remove('show');
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('orderDetailsModal');
    if (e.target === modal) {
        closeOrderModal();
    }
});
