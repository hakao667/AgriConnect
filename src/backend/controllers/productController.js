const Product = require("../models/Product");
const User = require("../models/User");
const { validationResult } = require("express-validator");

// Get all products with filters
exports.getAllProducts = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      location,
      search,
      sortBy,
      page = 1,
      limit = 12,
    } = req.query;

    let products = await Product.findAll();

    // Filter by category
    if (category && category !== "all") {
      products = products.filter(p => p.category === category);
    }

    // Filter by price
    if (minPrice || maxPrice) {
      const min = minPrice ? parseFloat(minPrice) : 0;
      const max = maxPrice ? parseFloat(maxPrice) : Infinity;
      products = products.filter(p => p.price >= min && p.price <= max);
    }

    // Filter by location
    if (location && location !== "all") {
      products = products.filter(p => p.location && p.location.toLowerCase().includes(location.toLowerCase()));
    }

    // Search by name or description
    if (search) {
      const query = search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    // Sort
    if (sortBy === "price_low") {
      products.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_high") {
      products.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "newest") {
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const totalProducts = products.length;
    const totalPages = Math.ceil(totalProducts / limitNum);
    const paginatedProducts = products.slice(skip, skip + limitNum);

    // Enrich with seller name
    const enrichedProducts = paginatedProducts.map(product => ({
      ...product,
      seller: product.sellerId?.name || 'Unknown Seller'
    }));

    res.status(200).json({
      message: "Products retrieved successfully",
      products: enrichedProducts,
      pagination: {
        currentPage: pageNum,
        totalProductsPage: enrichedProducts.length,
        totalProducts,
        totalPages,
        limit: limitNum,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get single product
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product retrieved successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get products by seller
exports.getSellerProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 12 } = req.query;

    let products = await Product.findBySeller(id);

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const totalProducts = products.length;
    const totalPages = Math.ceil(totalProducts / limitNum);
    const paginatedProducts = products.slice(skip, skip + limitNum);

    res.status(200).json({
      message: "Seller products retrieved successfully",
      products: paginatedProducts,
      pagination: {
        currentPage: pageNum,
        totalProducts,
        totalPages,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Create product
exports.createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      description,
      category,
      price,
      quantity,
      location,
      image,
    } = req.body;

    if (!name || !category || !price || !quantity) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const product = await Product.create({
      name,
      description,
      category,
      price: parseFloat(price),
      quantity: parseInt(quantity),
      location,
      image,
      sellerId: req.userId,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      category,
      price,
      quantity,
      location,
      image,
    } = req.body;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check if user is the seller
    const sellerIdString = product.sellerId._id ? product.sellerId._id.toString() : product.sellerId.toString();
    if (sellerIdString !== req.userId) {
      return res.status(403).json({ message: "Not authorized to update this product" });
    }

    const updatedProduct = await Product.update(id, {
      name,
      description,
      category,
      price: price ? parseFloat(price) : undefined,
      quantity: quantity ? parseInt(quantity) : undefined,
      location,
      image,
    });

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check if user is the seller
    const sellerIdString = product.sellerId._id ? product.sellerId._id.toString() : product.sellerId.toString();
    if (sellerIdString !== req.userId) {
      return res.status(403).json({ message: "Not authorized to delete this product" });
    }

    await Product.delete(id);

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
