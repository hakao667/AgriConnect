const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const productController = require("../controllers/productController");
const { verifyToken, verifyRole, getCurrentUser } = require("../middleware/auth");

// Get all products (public)
router.get("/", productController.getAllProducts);

// Get single product (public)
router.get("/:id", productController.getProductById);

// Get products by seller (public)
router.get("/seller/:id", productController.getSellerProducts);

// Create product (seller only)
router.post(
  "/",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  [
    body("name", "Product name is required").notEmpty(),
    body("description", "Description is required").notEmpty(),
    body("category", "Valid category is required").isIn([
      "Vegetables",
      "Fruits",
      "Grains",
      "Dairy",
      "Meat",
      "Organic",
      "Other",
    ]),
    body("price", "Valid price is required").isFloat({ min: 0 }),
    body("quantity", "Valid quantity is required").isInt({ min: 0 }),
    body("location", "Location is required").notEmpty(),
  ],
  productController.createProduct
);

// Update product (seller only)
router.put(
  "/:id",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  productController.updateProduct
);

// Delete product (seller only)
router.delete(
  "/:id",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  productController.deleteProduct
);

module.exports = router;
