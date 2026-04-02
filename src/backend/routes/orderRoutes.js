const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const orderController = require("../controllers/orderController");
const { verifyToken, verifyRole, getCurrentUser } = require("../middleware/auth");

// Create order (buyer only)
router.post(
  "/",
  verifyToken,
  verifyRole(["buyer"]),
  getCurrentUser,
  [
    body("items", "Items array is required").isArray().notEmpty(),
    body("totalAmount", "Valid total amount is required").isFloat({ min: 0.01 }),
    body("paymentMethod", "Valid payment method is required").isIn([
      "cash_on_delivery",
      "gcash",
      "paypal",
      "bank_transfer",
      "credit-card",
      "bank-transfer",
      "cash"
    ]),
    body("deliveryAddress", "Delivery address is required").notEmpty(),
  ],
  orderController.createOrder
);

// Get buyer orders
router.get(
  "/buyer/orders",
  verifyToken,
  verifyRole(["buyer"]),
  getCurrentUser,
  orderController.getBuyerOrders
);

// Get seller orders
router.get(
  "/seller/orders",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  orderController.getSellerOrders
);

// Get order by ID
router.get(
  "/:id",
  verifyToken,
  getCurrentUser,
  orderController.getOrderById
);

// Update order status (seller only)
router.put(
  "/:id/status",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  [
    body("status", "Valid status is required").isIn([
      "pending",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
    ]),
  ],
  orderController.updateOrderStatus
);

// Get seller analytics
router.get(
  "/seller/analytics",
  verifyToken,
  verifyRole(["seller"]),
  getCurrentUser,
  orderController.getSellerAnalytics
);

module.exports = router;
