const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a product name"],
    },
    description: String,
    price: {
      type: Number,
      required: [true, "Please provide a price"],
    },
    quantity: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      required: [true, "Please provide a category"],
    },
    image: {
      type: String,
      maxlength: [1000000, "Image file is too large (max 1MB base64)"],
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide a seller ID"],
    },
    location: String,
    rating: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const ProductModel = mongoose.model("Product", productSchema);

const Product = {
  // Create a new product
  create: async (productData) => {
    const product = await ProductModel.create(productData);
    return product.toObject();
  },

  // Find product by ID
  findById: async (id) => {
    const product = await ProductModel.findById(id).populate("sellerId");
    return product ? product.toObject() : null;
  },

  // Find all products
  findAll: async () => {
    const products = await ProductModel.find().populate("sellerId");
    return products.map(p => p.toObject());
  },

  // Find products by seller
  findBySeller: async (sellerId) => {
    const products = await ProductModel.find({ sellerId }).populate("sellerId");
    return products.map(p => p.toObject());
  },

  // Find products by category
  findByCategory: async (category) => {
    const products = await ProductModel.find({ category }).populate("sellerId");
    return products.map(p => p.toObject());
  },

  // Search products
  search: async (query) => {
    const products = await ProductModel.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    }).populate("sellerId");
    return products.map(p => p.toObject());
  },

  // Update product
  update: async (id, updates) => {
    const allowedFields = ["name", "description", "price", "quantity", "category", "image", "location", "rating"];
    const filteredUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        filteredUpdates[key] = value;
      }
    }
    const product = await ProductModel.findByIdAndUpdate(id, filteredUpdates, { new: true }).populate("sellerId");
    return product ? product.toObject() : null;
  },

  // Delete product
  delete: async (id) => {
    await ProductModel.findByIdAndDelete(id);
    return true;
  }
};

module.exports = Product;
