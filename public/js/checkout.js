// ==========================================
// CHECKOUT
// ==========================================

let checkoutCart = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadCheckoutData();
    setupPaymentMethodListener();
});

// Load checkout data
function loadCheckoutData() {
    checkoutCart = JSON.parse(localStorage.getItem('checkoutCart') || '[]');
    
    if (checkoutCart.length === 0) {
        alert('No items in cart!');
        window.location.href = 'buyer-cart.html';
        return;
    }

    displayCheckoutItems();
    displayCheckoutSummary();
    prefillUserInfo();
}

// Display checkout items
function displayCheckoutItems() {
    const container = document.getElementById('orderItems');
    
    container.innerHTML = checkoutCart.map(item => `
        <div class="summary-row">
            <span>${item.name} x${item.quantity}</span>
            <span>₱${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
}

// Display checkout summary
function displayCheckoutSummary() {
    const subtotal = checkoutCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 100;
    const tax = subtotal * 0.12;
    const total = subtotal + shipping + tax;

    document.getElementById('summarySubtotal').textContent = '₱' + subtotal.toFixed(2);
    document.getElementById('summaryShipping').textContent = '₱' + shipping.toFixed(2);
    document.getElementById('summaryTax').textContent = '₱' + tax.toFixed(2);
    document.getElementById('summaryTotal').textContent = '₱' + total.toFixed(2);
}

// Prefill user information from stored data
function prefillUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (user.fullname) {
        document.getElementById('fullName').value = user.fullname;
    }
    if (user.phone) {
        document.getElementById('phone').value = user.phone;
    }
    if (user.address) {
        document.getElementById('address').value = user.address;
    }
    if (user.city) {
        document.getElementById('city').value = user.city;
    }
}

// Setup payment method listener
function setupPaymentMethodListener() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const cardDetails = document.getElementById('cardDetails');
    
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'credit-card') {
                cardDetails.style.display = 'block';
                document.querySelectorAll('#cardForm input').forEach(input => {
                    input.required = true;
                });
            } else {
                cardDetails.style.display = 'none';
                document.querySelectorAll('#cardForm input').forEach(input => {
                    input.required = false;
                });
            }
        });
    });

    // Initially hide card details if not credit card
    if (document.querySelector('input[name="payment"]:checked').value !== 'credit-card') {
        cardDetails.style.display = 'none';
    }
}

// Format card number
document.getElementById('cardNumber')?.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s/g, '');
    let formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
    e.target.value = formattedValue;
});

// Format expiry date
document.getElementById('expiry')?.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
});

// Place order
async function placeOrder() {
    if (!validateCheckoutForm()) {
        return;
    }

    const fullName = document.getElementById('fullName').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postal = document.getElementById('postal').value;

    const deliveryAddress = `${fullName}, ${address}, ${city} ${postal}, ${phone}`;

    let paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    // Map frontend payment method values to backend values
    const paymentMethodMap = {
        'credit-card': 'gcash',
        'paypal': 'paypal',
        'bank-transfer': 'bank_transfer',
        'cash': 'cash_on_delivery'
    };
    
    paymentMethod = paymentMethodMap[paymentMethod] || 'cash_on_delivery';

    // Validate card details if credit card
    if (document.querySelector('input[name="payment"]:checked').value === 'credit-card') {
        const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
        if (!/^\d{16}$/.test(cardNumber)) {
            alert('Invalid card number!');
            return;
        }
    }

    try {
        // Calculate total
        const subtotal = checkoutCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = 100;
        const tax = subtotal * 0.12;
        const totalAmount = subtotal + shipping + tax;

        // Create order - ensure items have productId field
        const orderData = {
            items: checkoutCart.map(item => ({
                productId: item._id || item.id,
                quantity: item.quantity,
                price: item.price,
            })),
            deliveryAddress: deliveryAddress,
            paymentMethod: paymentMethod,
            totalAmount: totalAmount,
        };

        console.log('Sending order:', orderData);
        const response = await api.createOrder(orderData);
        console.log('Order response:', response);

        // Show success modal
        const orderNumber = 'ORDER-' + Date.now();
        document.getElementById('orderNumber').textContent = orderNumber;
        document.getElementById('successModal').classList.add('show');

        // Clear cart
        api.clearCart();

        // Store order in localStorage for reference
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push({...orderData, orderNumber});
        localStorage.setItem('orders', JSON.stringify(orders));

    } catch (error) {
        console.error('Order error:', error);
        alert('Order placement failed: ' + error.message);
    }
}

// Validate checkout form
function validateCheckoutForm() {
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const postal = document.getElementById('postal').value.trim();

    if (!fullName || !phone || !address || !city || !postal) {
        alert('Please fill in all delivery address fields!');
        return false;
    }

    if (!/^\d{10,}$/.test(phone.replace(/\D/g, ''))) {
        alert('Please enter a valid phone number!');
        return false;
    }

    return true;
}

// Go to dashboard
function goToDashboard() {
    window.location.href = 'buyer-dashboard.html';
}
