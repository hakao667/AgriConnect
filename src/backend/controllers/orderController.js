const { Order, OrderItem } = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const { validationResult } = require("express-validator");

// Create order
exports.createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    let { items, totalAmount, paymentMethod, deliveryAddress } = req.body;

    console.log('Creating order with:', { items, totalAmount, paymentMethod, deliveryAddress });

    // Normalize payment method
    const paymentMethodMap = {
      'credit-card': 'gcash',
      'bank-transfer': 'bank_transfer',
      'cash': 'cash_on_delivery'
    };
    
    if (paymentMethodMap[paymentMethod]) {
      paymentMethod = paymentMethodMap[paymentMethod];
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    // Group items by seller
    const ordersBySeller = {};

    for (const item of items) {
      console.log('Processing item:', item);
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient quantity for ${product.name}. Available: ${product.quantity}`,
        });
      }

      if (!ordersBySeller[product.sellerId._id]) {
        ordersBySeller[product.sellerId._id] = [];
      }

      ordersBySeller[product.sellerId._id].push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Create separate orders for each seller
    const createdOrders = [];

    for (const [sellerId, sellerItems] of Object.entries(ordersBySeller)) {
      const totalPrice = sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      console.log('Creating order for seller:', sellerId, 'with items:', sellerItems);

      const order = await Order.create({
        buyerId: req.userId,
        sellerId: sellerId, // Keep as MongoDB ObjectId string, don't parseInt
        items: sellerItems,
        totalPrice,
        deliveryAddress,
        paymentMethod: paymentMethod || "cash_on_delivery",
      });

      // Update product quantities
      for (const item of sellerItems) {
        const product = await Product.findById(item.productId);
        await Product.update(item.productId, {
          quantity: product.quantity - item.quantity,
        });
      }

      createdOrders.push(order);
    }

    res.status(201).json({
      message: "Order(s) created successfully",
      orders: createdOrders,
    });
  } catch (error) {
    console.error('Order creation error:', error.message, error.stack);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get buyer orders
exports.getBuyerOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let orders = await Order.findByBuyer(req.userId);

    if (status) {
      orders = orders.filter(o => o.status === status);
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const totalOrders = orders.length;
    const totalPages = Math.ceil(totalOrders / limitNum);
    const paginatedOrders = orders.slice(skip, skip + limitNum);

    // Convert to plain objects
    const plainOrders = paginatedOrders.map(order => 
      order.toObject ? order.toObject() : order
    );

    res.status(200).json({
      message: "Orders retrieved successfully",
      orders: plainOrders,
      pagination: {
        currentPage: pageNum,
        totalOrders,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Get buyer orders error:', error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get seller orders
exports.getSellerOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let orders = await Order.findBySeller(req.userId);

    if (status) {
      orders = orders.filter(o => o.status === status);
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const totalOrders = orders.length;
    const totalPages = Math.ceil(totalOrders / limitNum);
    const paginatedOrders = orders.slice(skip, skip + limitNum);

    // Convert to plain objects
    const plainOrders = paginatedOrders.map(order => 
      order.toObject ? order.toObject() : order
    );

    res.status(200).json({
      message: "Orders retrieved successfully",
      orders: plainOrders,
      pagination: {
        currentPage: pageNum,
        totalOrders,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Get seller orders error:', error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is buyer or seller
    const isBuyer = order.buyerId === req.userId;
    const isSeller = order.sellerId === req.userId;

    if (!isBuyer && !isSeller) {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }

    const items = await OrderItem.findByOrder(order.id);
    const buyer = await User.findById(order.buyerId);
    const seller = await User.findById(order.sellerId);

    const enrichedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      enrichedItems.push({ ...item, product });
    }

    res.status(200).json({
      message: "Order retrieved successfully",
      order: { ...order, items: enrichedItems, buyer, seller },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update order status (seller only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is the seller
    if (order.sellerId !== req.userId) {
      return res.status(403).json({ message: "Not authorized to update this order" });
    }

    const updatedOrder = await Order.updateStatus(id, status);

    res.status(200).json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get seller analytics
exports.getSellerAnalytics = async (req, res) => {
  try {
    const orders = await Order.findBySeller(req.userId);

    const analytics = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + order.totalPrice, 0),
      pendingOrders: orders.filter(o => o.status === "pending").length,
      confirmedOrders: orders.filter(o => o.status === "confirmed").length,
      shippedOrders: orders.filter(o => o.status === "shipped").length,
      deliveredOrders: orders.filter(o => o.status === "delivered").length,
      cancelledOrders: orders.filter(o => o.status === "cancelled").length,
    };

    res.status(200).json({
      message: "Analytics retrieved successfully",
      analytics,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
