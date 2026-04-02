// ==========================================
// BUYER DASHBOARD - Product Browsing
// ==========================================

// Initialize
let currentPage = 1;
const itemsPerPage = 12;
let allProducts = [];
let filteredProducts = [];
let currentProductForModal = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProducts();
    setupEventListeners();
    updateCartCount();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('searchInput')?.addEventListener('input', applyFilters);
    document.getElementById('priceRange')?.addEventListener('input', (e) => {
        document.getElementById('priceValue').textContent = '₱' + e.target.value;
        applyFilters();
    });
    document.getElementById('locationFilter')?.addEventListener('input', applyFilters);

    // Category checkboxes
    document.querySelectorAll('.filter-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
}

// Load products from API
async function loadProducts() {
    try {
        const response = await api.getProducts();
        // The API returns { products: [...], pagination: {...}, ... }
        allProducts = response.products || response.data || response || [];
        
        // Normalize product IDs to ensure they have _id field for API calls
        allProducts = allProducts.map(product => ({
            ...product,
            _id: product._id || product.id, // Ensure _id exists
        }));
        
        console.log('Loaded products:', allProducts);
        
        // If no data from API, use sample data for demonstration
        if (allProducts.length === 0) {
            allProducts = getSampleProducts();
        }

        filteredProducts = allProducts;
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        // Use sample data if API fails
        allProducts = getSampleProducts();
        // Normalize sample data
        allProducts = allProducts.map(product => ({
            ...product,
            _id: product._id || product.id,
        }));
        filteredProducts = allProducts;
        displayProducts();
    }
}

// Sample products for demonstration
function getSampleProducts() {
    return [
        {
            id: 1,
            name: 'Fresh Tomatoes',
            seller: 'Juan\'s Farm',
            description: 'Locally grown, organic tomatoes',
            price: 45,
            quantity: 100,
            category: 'vegetables',
            location: 'Benguet',
            image: '🍅'
        },
        {
            id: 2,
            name: 'Mangoes',
            seller: 'Mango Paradise Farm',
            description: 'Sweet and juicy mangoes',
            price: 120,
            quantity: 80,
            category: 'fruits',
            location: 'Iloilo',
            image: '🥭'
        },
        {
            id: 3,
            name: 'Brown Rice',
            seller: 'Rice Valley',
            description: 'Premium brown rice',
            price: 35,
            quantity: 200,
            category: 'grains',
            location: 'Nueva Ecija',
            image: '🌾'
        },
        {
            id: 4,
            name: 'Fresh Milk',
            seller: 'Dairy Fresh',
            description: 'Pure fresh milk from farms',
            price: 60,
            quantity: 50,
            category: 'dairy',
            location: 'Mindoro',
            image: '🥛'
        },
        {
            id: 5,
            name: 'Carrots',
            seller: 'Veggie Garden',
            description: 'Orange, crunchy carrots',
            price: 38,
            quantity: 150,
            category: 'vegetables',
            location: 'Tagaytay',
            image: '🥕'
        },
        {
            id: 6,
            name: 'Bananas',
            seller: 'Tropical Fruits Co',
            description: 'Fresh yellow bananas',
            price: 30,
            quantity: 200,
            category: 'fruits',
            location: 'Davao',
            image: '🍌'
        },
        {
            id: 7,
            name: 'Lettuce',
            seller: 'Green Acres',
            description: 'Crisp and fresh lettuce',
            price: 25,
            quantity: 120,
            category: 'vegetables',
            location: 'Laguna',
            image: '🥬'
        },
        {
            id: 8,
            name: 'Corn',
            seller: 'Corn Estate',
            description: 'Sweet corn ears',
            price: 50,
            quantity: 90,
            category: 'vegetables',
            location: 'Nueva Vizcaya',
            image: '🌽'
        },
        {
            id: 9,
            name: 'Pineapples',
            seller: 'Pineapple Plantation',
            description: 'Fresh golden pineapples',
            price: 75,
            quantity: 100,
            category: 'fruits',
            location: 'Nueva Vizcaya',
            image: '🍍'
        },
        {
            id: 10,
            name: 'Strawberries',
            seller: 'Berry Farm',
            description: 'Sweet red strawberries',
            price: 90,
            quantity: 60,
            category: 'fruits',
            location: 'Benguet',
            image: '🍓'
        },
        {
            id: 11,
            name: 'Potatoes',
            seller: 'Root Vegetables Inc',
            description: 'Quality potatoes',
            price: 32,
            quantity: 180,
            category: 'vegetables',
            location: 'Pangasinan',
            image: '🥔'
        },
        {
            id: 12,
            name: 'Cheese',
            seller: 'Mountain Dairy',
            description: 'Handmade cheese',
            price: 150,
            quantity: 40,
            category: 'dairy',
            location: 'Baguio',
            image: '🧀'
        }
    ];
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    const location = document.getElementById('locationFilter').value.toLowerCase();
    
    const selectedCategories = Array.from(document.querySelectorAll('.filter-checkbox input:checked'))
        .map(checkbox => checkbox.value);

    filteredProducts = allProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                            product.description.toLowerCase().includes(searchTerm);
        const matchesPrice = product.price <= maxPrice;
        const matchesLocation = location === '' || product.location.toLowerCase().includes(location);
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);

        return matchesSearch && matchesPrice && matchesLocation && matchesCategory;
    });

    currentPage = 1;
    displayProducts();
}

// Apply sorting
function applySortFilter() {
    const sortBy = document.getElementById('sortBy').value;

    switch (sortBy) {
        case 'newest':
            // Already in order
            break;
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'popular':
            // In a real app, this would sort by popularity/ratings
            filteredProducts.sort((a, b) => b.quantity - a.quantity);
            break;
    }

    displayProducts();
}

// Display products
function displayProducts() {
    const grid = document.getElementById('productsGrid');
    
    if (filteredProducts.length === 0) {
        grid.innerHTML = '<div class="empty-state">No products found matching your criteria.</div>';
        return;
    }

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const productsToDisplay = filteredProducts.slice(start, end);

    grid.innerHTML = productsToDisplay.map(product => {
        // Handle image - could be base64, emoji, or placeholder
        let imageHtml;
        if (product.image && product.image.startsWith('data:image')) {
            imageHtml = `<img src="${product.image}" alt="${product.name}" style="width:100%; height:100%; object-fit:cover;">`;
        } else if (product.image && !product.image.includes('undefined')) {
            imageHtml = product.image; // emoji or text
        } else {
            imageHtml = '📦'; // fallback placeholder
        }
        
        return `
        <div class="product-card" onclick="openProductModal('${product._id || product.id}')">
            <div class="product-image">${imageHtml}</div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-seller">By ${product.seller || 'Unknown'}</p>
                <p class="product-description">${product.description || ''}</p>
                <p class="product-price">₱${product.price.toFixed(2)}</p>
                <p class="product-meta">
                    📍 ${product.location || 'Philippines'} | 
                    ${product.quantity > 0 ? `✓ In Stock` : 'Out of Stock'}
                </p>
            </div>
        </div>
    `;
    }).join('');

    updatePaginationInfo();
}

// Open product modal
function openProductModal(productId) {
    const product = allProducts.find(p => p._id === productId || p.id === productId);
    if (!product) return;

    currentProductForModal = product;

    document.getElementById('modalProductName').textContent = product.name;
    document.getElementById('modalProductSeller').textContent = `Sold by ${product.seller || 'Unknown'}`;
    document.getElementById('modalProductDescription').textContent = product.description || '';
    document.getElementById('modalProductPrice').textContent = `₱${product.price.toFixed(2)}`;
    document.getElementById('modalProductQuantity').textContent = `${product.quantity} units available`;
    document.getElementById('modalProductLocation').textContent = product.location || 'Philippines';
    document.getElementById('modalProductImage').textContent = product.image;
    document.getElementById('quantityInput').value = 1;
    document.getElementById('quantityInput').max = product.quantity;

    document.getElementById('productModal').classList.add('show');
}

// Close product modal
function closeProductModal() {
    document.getElementById('productModal').classList.remove('show');
    currentProductForModal = null;
}

// Add to cart
function addToCart() {
    if (!currentProductForModal) return;

    const quantity = parseInt(document.getElementById('quantityInput').value);
    
    if (quantity <= 0 || quantity > currentProductForModal.quantity) {
        alert('Invalid quantity selected');
        return;
    }

    api.addToCart(currentProductForModal, quantity);
    updateCartCount();
    alert(`${quantity} ${currentProductForModal.name}(s) added to cart!`);
    closeProductModal();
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

// Pagination
function updatePaginationInfo() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        displayProducts();
        window.scrollTo(0, 0);
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayProducts();
        window.scrollTo(0, 0);
    }
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('priceRange').value = 1000;
    document.getElementById('priceValue').textContent = '₱1000';
    document.getElementById('locationFilter').value = '';
    document.querySelectorAll('.filter-checkbox input').forEach(checkbox => checkbox.checked = false);
    
    filteredProducts = allProducts;
    currentPage = 1;
    displayProducts();
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('productModal');
    if (e.target === modal) {
        closeProductModal();
    }
});
