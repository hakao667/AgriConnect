// ==========================================
// SHOPPING CART
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayCart();
    displayUserName();
});

// Display cart items
function displayCart() {
    const cart = api.getCart();
    const container = document.getElementById('cartItemsContainer');
    const emptyMessage = document.getElementById('emptyCartMessage');

    if (cart.length === 0) {
        container.style.display = 'none';
        emptyMessage.style.display = 'block';
        updateCartSummary();
        return;
    }

    emptyMessage.style.display = 'none';
    container.innerHTML = cart.map(item => {
        const itemId = item._id || item.id;
        let imageHtml;
        if (item.image && item.image.startsWith('data:image')) {
            imageHtml = `<img src="${item.image}" alt="${item.name}" style="width:100%; height:100%; object-fit:cover;">`;
        } else if (item.image && !item.image.includes('undefined')) {
            imageHtml = item.image;
        } else {
            imageHtml = '📦';
        }
        
        return `
        <div class="cart-item">
            <div class="cart-item-image">${imageHtml}</div>
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>By ${item.seller || 'Unknown'}</p>
                <p>Price: ₱${item.price.toFixed(2)} per unit</p>
            </div>
            <div class="cart-item-controls">
                <button onclick="updateQuantity('${itemId}', -1)">−</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity('${itemId}', 1)">+</button>
            </div>
            <div style="text-align: right;">
                <p style="font-weight: bold;">₱${(item.price * item.quantity).toFixed(2)}</p>
                <button class="btn btn-danger btn-small" onclick="removeFromCart('${itemId}')">Remove</button>
            </div>
        </div>
    `;
    }).join('');

    updateCartSummary();
}

// Update cart summary
function updateCartSummary() {
    const cart = api.getCart();
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = cart.length > 0 ? 100 : 0; // Fixed shipping fee
    const tax = subtotal * 0.12; // 12% tax
    const total = subtotal + shipping + tax;

    document.getElementById('subtotal').textContent = '₱' + subtotal.toFixed(2);
    document.getElementById('shipping').textContent = '₱' + shipping.toFixed(2);
    document.getElementById('tax').textContent = '₱' + tax.toFixed(2);
    document.getElementById('total').textContent = '₱' + total.toFixed(2);
}

// Update quantity
function updateQuantity(productId, change) {
    const cart = api.getCart();
    const item = cart.find(item => (item._id || item.id) === productId);

    if (item) {
        const newQuantity = item.quantity + change;
        
        if (newQuantity > 0 && newQuantity <= item.quantity + 100) {
            api.updateCartItem(productId, newQuantity);
            displayCart();
        } else if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            alert('Quantity exceeds available stock');
        }
    }
}

// Remove from cart
function removeFromCart(productId) {
    if (confirm('Remove this item from cart?')) {
        api.removeFromCart(productId);
        displayCart();
        updateCartCount();
    }
}

// Proceed to checkout
function proceedToCheckout() {
    const cart = api.getCart();
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    // Save checkout data
    localStorage.setItem('checkoutCart', JSON.stringify(cart));
    window.location.href = 'buyer-checkout.html';
}

// Update cart count
function updateCartCount() {
    const cart = api.getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}
