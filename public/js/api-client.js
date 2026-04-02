// ==========================================
// API CLIENT - Utility for API Communication
// ==========================================
class APIClient {
    constructor(baseURL = 'http://localhost:5000/api') {
        this.baseURL = baseURL;
    }

    // Get auth token from localStorage
    getToken() {
        return localStorage.getItem('token');
    }

    // Set headers with auth token
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    // Generic fetch method
    async request(endpoint, method = 'GET', data = null) {
        const url = `${this.baseURL}${endpoint}`;
        const options = {
            method,
            headers: this.getHeaders(),
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'API Error');
            }

            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Authentication endpoints
    signupBuyer(data) {
        return this.request('/auth/signup', 'POST', { ...data, role: 'buyer' });
    }

    loginBuyer(email, password) {
        return this.request('/auth/login', 'POST', { email, password, role: 'buyer' });
    }

    signupSeller(data) {
        return this.request('/auth/signup', 'POST', { ...data, role: 'seller' });
    }

    loginSeller(email, password) {
        return this.request('/auth/login', 'POST', { email, password, role: 'seller' });
    }

    getProfile() {
        return this.request('/auth/profile', 'GET');
    }

    updateProfile(data) {
        return this.request('/auth/profile', 'PUT', data);
    }

    // Product endpoints
    getProducts(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/products?${query}`, 'GET');
    }

    getProductById(id) {
        return this.request(`/products/${id}`, 'GET');
    }

    createProduct(data) {
        return this.request('/products', 'POST', data);
    }

    updateProduct(id, data) {
        return this.request(`/products/${id}`, 'PUT', data);
    }

    deleteProduct(id) {
        return this.request(`/products/${id}`, 'DELETE');
    }

    // Order endpoints
    createOrder(data) {
        return this.request('/orders', 'POST', data);
    }

    getOrders(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/orders?${query}`, 'GET');
    }

    getBuyerOrders(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/orders/buyer/orders?${query}`, 'GET');
    }

    getSellerOrders(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/orders/seller/orders?${query}`, 'GET');
    }

    getOrderById(id) {
        return this.request(`/orders/${id}`, 'GET');
    }

    updateOrderStatus(id, status) {
        return this.request(`/orders/${id}`, 'PUT', { status });
    }

    // Cart management
    getCart() {
        return JSON.parse(localStorage.getItem('cart') || '[]');
    }

    saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    addToCart(product, quantity) {
        const cart = this.getCart();
        const productId = product._id || product.id;
        const existingItem = cart.find(item => (item._id || item.id) === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            // Ensure product has _id field for API calls
            const cartItem = { ...product, quantity };
            if (!cartItem._id && cartItem.id) {
                cartItem._id = cartItem.id;
            }
            cart.push(cartItem);
        }

        this.saveCart(cart);
    }

    removeFromCart(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => (item._id || item.id) !== productId);
        this.saveCart(cart);
    }

    updateCartItem(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => (item._id || item.id) === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart(cart);
            }
        }
    }

    clearCart() {
        localStorage.removeItem('cart');
    }
}

// Create global API client instance
const api = new APIClient();
