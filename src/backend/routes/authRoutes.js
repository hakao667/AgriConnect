const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { verifyToken, getCurrentUser } = require("../middleware/auth");

// Signup
router.post(
  "/signup",
  [
    body("name", "Full name is required").notEmpty(),
    body("email", "Valid email is required").isEmail(),
    body("password", "Password must be at least 6 characters").isLength({
      min: 6,
    }),
    body("role", "User type must be buyer or seller").isIn([
      "buyer",
      "seller",
    ]),
  ],
  authController.signup
);

// Login
router.post(
  "/login",
  [
    body("email", "Valid email is required").isEmail(),
    body("password", "Password is required").notEmpty(),
    body("role", "User type is required").isIn(["buyer", "seller"]),
  ],
  authController.login
);

// Get profile
router.get("/profile", verifyToken, getCurrentUser, authController.getProfile);

// Update profile
router.put(
  "/profile",
  verifyToken,
  getCurrentUser,
  authController.updateProfile
);

module.exports = router;
