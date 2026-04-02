// ==========================================
// SELLER PRODUCTS - Product Management
// ==========================================

let sellerProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    displayUserName();
    loadSellerProducts();
    setupProductFormListener();
});

// Load seller products from API
async function loadSellerProducts() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id) {
            console.error('User ID not found in localStorage');
            displayProductsTable();
            return;
        }

        const response = await api.getProducts();
        console.log('API Response:', response);
        console.log('User ID:', user.id);
        
        // Filter to show only this seller's products
        sellerProducts = (response.products || []).filter(p => {
            if (p.sellerId) {
                // Extract sellerId properly - it could be an object with _id or just an id string
                let pSellerId;
                if (typeof p.sellerId === 'object' && p.sellerId !== null) {
                    pSellerId = p.sellerId._id || p.sellerId.id;
                } else {
                    pSellerId = p.sellerId;
                }
                
                const match = String(pSellerId) === String(user.id);
                console.log(`Product ${p.name} - sellerId: ${pSellerId}, userId: ${user.id}, match: ${match}`);
                return match;
            }
            return false;
        });
        
        console.log(`Loaded ${sellerProducts.length} products for seller ${user.id}`);
        displayProductsTable();
    } catch (error) {
        console.error('Failed to load products:', error);
        sellerProducts = [];
        displayProductsTable();
    }
}

// Display products table
function displayProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    
    if (sellerProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 30px;">
                    <p>No products yet. <a href="#" onclick="openAddProductModal(); return false;">Add your first product</a></p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = sellerProducts.map((product, index) => `
        <tr>
            <td>${product.name}</td>
            <td>${product.category || 'N/A'}</td>
            <td>₱${product.price.toFixed(2)}</td>
            <td>${product.quantity}</td>
            <td><span class="status-badge pending">${product.quantity > 0 ? 'Active' : 'Out of Stock'}</span></td>
            <td>${new Date(product.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-small" onclick="editProduct(${index})" style="margin-right: 0.5rem;">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct(${index})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Setup product form listener
function setupProductFormListener() {
    const form = document.getElementById('productForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveProduct();
    });

    // Image preview
    const imageInput = document.getElementById('image');
    if (imageInput) {
        imageInput.addEventListener('change', (e) => {
            const preview = document.getElementById('imagePreview');
            if (e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
}

// Open add product modal
function openAddProductModal() {
    resetProductForm();
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('productModal').classList.add('show');
    document.getElementById('productForm').dataset.editIndex = '';
}

// Edit product
function editProduct(index) {
    const product = sellerProducts[index];
    
    document.getElementById('productName').value = product.name;
    document.getElementById('category').value = product.category || '';
    document.getElementById('price').value = product.price;
    document.getElementById('quantity').value = product.quantity;
    document.getElementById('description').value = product.description || '';
    document.getElementById('unit').value = product.unit || 'kg';

    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('productForm').dataset.editIndex = index;
    document.getElementById('productModal').classList.add('show');
}

// Save product to API
async function saveProduct() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const formData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value),
        quantity: parseInt(document.getElementById('quantity').value),
        description: document.getElementById('description').value,
        unit: document.getElementById('unit').value,
        location: user.location || user.city || 'Philippines',
    };

    // Handle image upload if file selected
    const imageInput = document.getElementById('image');
    if (imageInput && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = async (event) => {
            // Compress image to reasonable size (max 500KB)
            const base64Image = event.target.result;
            const compressedImage = await compressImage(base64Image);
            formData.image = compressedImage;
            await saveProductToAPI(formData);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        await saveProductToAPI(formData);
    }
}

// Compress image to reasonable size
async function compressImage(base64Image, maxSize = 500000) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let { width, height } = img;
            
            // Reduce dimensions if image is too large
            if (width > 1200 || height > 1200) {
                const ratio = Math.min(1200 / width, 1200 / height);
                width *= ratio;
                height *= ratio;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Reduce quality until file size is acceptable
            let quality = 0.9;
            let compressedImage = canvas.toDataURL('image/jpeg', quality);
            
            while (compressedImage.length > maxSize && quality > 0.1) {
                quality -= 0.1;
                compressedImage = canvas.toDataURL('image/jpeg', quality);
            }
            
            if (compressedImage.length > maxSize) {
                console.warn('Image is still large after compression, uploading anyway');
            }
            
            resolve(compressedImage);
        };
        img.onerror = () => {
            console.warn('Failed to compress image, using original');
            resolve(base64Image);
        };
        img.src = base64Image;
    });
}

async function saveProductToAPI(formData) {
    // Validate
    if (!formData.name || !formData.category || !formData.price || formData.quantity < 0 || !formData.description) {
        alert('Please fill in all required fields!');
        return;
    }

    try {
        const editIndex = document.getElementById('productForm').dataset.editIndex;
        
        if (editIndex !== '') {
            // Update existing product
            const productId = sellerProducts[editIndex]._id;
            await api.updateProduct(productId, formData);
            alert('Product updated successfully!');
        } else {
            // Create new product
            await api.createProduct(formData);
            alert('Product created successfully!');
        }
        
        // Refresh products list
        await loadSellerProducts();
        closeProductModal();
    } catch (error) {
        alert('Error saving product: ' + error.message);
    }
}

// Delete product
function deleteProduct(index) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            const productId = sellerProducts[index]._id;
            api.deleteProduct(productId);
            sellerProducts.splice(index, 1);
            displayProductsTable();
            alert('Product deleted successfully!');
        } catch (error) {
            alert('Error deleting product: ' + error.message);
        }
    }
}

// Close product modal
function closeProductModal() {
    document.getElementById('productModal').classList.remove('show');
    resetProductForm();
}

// Reset product form
function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('productForm').dataset.editIndex = '';
}

// Display user name
function displayUserName() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const sellerNameDisplay = document.getElementById('sellerNameDisplay');
    
    if (sellerNameDisplay && user.name) {
        sellerNameDisplay.textContent = user.name.split(' ')[0];
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('productModal');
    if (e.target === modal) {
        closeProductModal();
    }
});
