// ==========================================
// SELLER ORDERS - Order Management
// ==========================================

let sellerOrders = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadSellerOrders();
});

// Load seller orders
async function loadSellerOrders() {
    try {
        // Load from API
        const response = await api.getSellerOrders();
        
        if (response && response.orders && response.orders.length > 0) {
            sellerOrders = response.orders.map(order => {
                // Calculate totals from items
                const subtotal = order.items && order.items.length > 0
                    ? order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
                    : 0;
                const shipping = 100;
                const tax = subtotal * 0.12;
                const itemCount = order.items ? order.items.length : 0;
                const totalQuantity = order.items 
                    ? order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
                    : 0;
                const itemDetails = itemCount > 0 
                    ? `${itemCount} item(s)` 
                    : 'N/A';
                
                return {
                    id: order._id,
                    orderNumber: order._id.substring(0, 8).toUpperCase(),
                    buyerName: order.buyerId?.name || 'Unknown Buyer',
                    buyerEmail: order.buyerId?.email || 'N/A',
                    buyerPhone: order.buyerId?.phone || 'N/A',
                    buyerAddress: order.deliveryAddress || 'N/A',
                    product: itemDetails,
                    quantity: totalQuantity,
                    subtotal: subtotal,
                    shipping: shipping,
                    tax: tax,
                    total: order.totalPrice || (subtotal + shipping + tax),
                    status: order.status || 'pending',
                    orderDate: order.createdAt,
                    items: order.items || []
                };
            });
        } else {
            // Fallback to sample orders for demo
            sellerOrders = generateSampleOrders();
        }
    } catch (error) {
        console.warn('Failed to load orders from API, using sample data:', error);
        // Fallback to sample orders for demo
        sellerOrders = generateSampleOrders();
    }

    filterOrders('all');
}

// Generate sample orders for demonstration
function generateSampleOrders() {
    return [
        {
            id: 1,
            orderNumber: 'ORD-2026031001',
            buyerName: 'Maria Santos',
            buyerEmail: 'maria@email.com',
            buyerPhone: '09171234567',
            buyerAddress: '123 Main St, Manila',
            product: 'Fresh Tomatoes',
            quantity: 5,
            subtotal: 225,
            shipping: 100,
            tax: 39,
            total: 364,
            status: 'pending',
            orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 2,
            orderNumber: 'ORD-2026031002',
            buyerName: 'Juan Dela Cruz',
            buyerEmail: 'juan@email.com',
            buyerPhone: '09175654321',
            buyerAddress: '456 Oak Ave, Quezon City',
            product: 'Mangoes',
            quantity: 10,
            subtotal: 1200,
            shipping: 100,
            tax: 156,
            total: 1456,
            status: 'confirmed',
            orderDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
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

    let filteredOrders = sellerOrders;
    
    if (status !== 'all') {
        filteredOrders = sellerOrders.filter(order => order.status === status);
    }

    displayOrdersTable(filteredOrders);
}

// Display orders table
function displayOrdersTable(ordersToDisplay) {
    const tbody = document.getElementById('ordersTableBody');
    
    if (ordersToDisplay.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 30px;">No orders found</td></tr>';
        return;
    }

    tbody.innerHTML = ordersToDisplay.map(order => `
        <tr>
            <td>${order.orderNumber}</td>
            <td>${order.buyerName}</td>
            <td>${order.buyerEmail}</td>
            <td>${order.product}</td>
            <td>₱${(order.total || 0).toFixed(2)}</td>
            <td><span class="status-badge ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></td>
            <td>${new Date(order.orderDate).toLocaleDateString()}</td>
            <td><button class="btn btn-small" onclick="openOrderDetailsModal('${order.orderNumber}')">View</button></td>
        </tr>
    `).join('');
}

// Open order details modal
function openOrderDetailsModal(orderNumber) {
    const order = sellerOrders.find(o => o.orderNumber === orderNumber);
    if (!order) return;

    document.getElementById('detailOrderNumber').textContent = order.orderNumber;
    document.getElementById('detailOrderDate').textContent = new Date(order.orderDate).toLocaleDateString();
    document.getElementById('detailOrderStatus').textContent = order.status.toUpperCase();
    document.getElementById('detailOrderStatus').className = `status-badge ${order.status}`;

    // Buyer info
    document.getElementById('detailBuyerName').textContent = order.buyerName;
    document.getElementById('detailBuyerEmail').textContent = order.buyerEmail;
    document.getElementById('detailBuyerPhone').textContent = order.buyerPhone;
    document.getElementById('detailBuyerAddress').textContent = order.buyerAddress;

    // Order items
    const itemsHtml = `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.375rem;">
            <span><strong>${order.product}</strong></span>
            <span>Qty: ${order.quantity}</span>
            <span>₱${(order.subtotal / order.quantity * order.quantity).toFixed(2)}</span>
        </div>
    `;
    document.getElementById('detailOrderItems').innerHTML = itemsHtml;

    // Totals
    document.getElementById('detailSubtotal').textContent = '₱' + (order.subtotal || 0).toFixed(2);
    document.getElementById('detailShipping').textContent = '₱' + (order.shipping || 0).toFixed(2);
    document.getElementById('detailTax').textContent = '₱' + (order.tax || 0).toFixed(2);
    document.getElementById('detailTotal').textContent = '₱' + (order.total || 0).toFixed(2);

    // Store order number for status update
    document.getElementById('statusUpdate').dataset.orderNumber = orderNumber;

    document.getElementById('orderDetailsModal').classList.add('show');
}

// Update order status
function updateOrderStatus() {
    const newStatus = document.getElementById('statusUpdate').value;
    const orderNumber = document.getElementById('statusUpdate').dataset.orderNumber;

    if (!newStatus) {
        alert('Please select a status');
        return;
    }

    const orderIndex = sellerOrders.findIndex(o => o.orderNumber === orderNumber);
    if (orderIndex === -1) return;

    sellerOrders[orderIndex].status = newStatus;
    localStorage.setItem('sellerOrders', JSON.stringify(sellerOrders));

    alert('Order status updated successfully!');
    closeOrderModal();
    filterOrders(currentFilter);
}

// Close order modal
function closeOrderModal() {
    document.getElementById('orderDetailsModal').classList.remove('show');
}

// Display user name
function displayUserName() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const sellerNameDisplay = document.getElementById('sellerNameDisplay');
    
    if (sellerNameDisplay && user.fullname) {
        sellerNameDisplay.textContent = user.fullname.split(' ')[0];
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('orderDetailsModal');
    if (e.target === modal) {
        closeOrderModal();
    }
});
