const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide a buyer ID"],
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide a seller ID"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Please provide a total price"],
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    deliveryAddress: {
      type: String,
      required: [true, "Please provide a delivery address"],
    },
    paymentMethod: String,
    items: [orderItemSchema],
  },
  {
    timestamps: true,
  }
);

const OrderModel = mongoose.model("Order", orderSchema);

const Order = {
  // Create a new order
  create: async (orderData) => {
    const order = await OrderModel.create(orderData);
    const populated = await order.populate(["buyerId", "sellerId", "items.productId"]);
    return populated.toObject();
  },

  // Find order by ID
  findById: async (id) => {
    const order = await OrderModel.findById(id).populate(["buyerId", "sellerId", "items.productId"]);
    return order ? order.toObject() : null;
  },

  // Find orders by buyer
  findByBuyer: async (buyerId) => {
    const orders = await OrderModel.find({ buyerId }).sort({ createdAt: -1 }).populate(["buyerId", "sellerId", "items.productId"]);
    return orders.map(o => o.toObject());
  },

  // Find orders by seller
  findBySeller: async (sellerId) => {
    const orders = await OrderModel.find({ sellerId }).sort({ createdAt: -1 }).populate(["buyerId", "sellerId", "items.productId"]);
    return orders.map(o => o.toObject());
  },

  // Get all orders
  findAll: async () => {
    const orders = await OrderModel.find().sort({ createdAt: -1 }).populate(["buyerId", "sellerId", "items.productId"]);
    return orders.map(o => o.toObject());
  },

  // Update order status
  updateStatus: async (id, status) => {
    const order = await OrderModel.findByIdAndUpdate(id, { status }, { new: true }).populate(["buyerId", "sellerId", "items.productId"]);
    return order ? order.toObject() : null;
  },

  // Delete order
  delete: async (id) => {
    await OrderModel.findByIdAndDelete(id);
    return true;
  }
};

const OrderItem = {
  // Create order item (now just adds to items array)
  create: async (itemData) => {
    // This is handled within the Order.create method
    return itemData;
  },

  // Find order items by order ID
  findByOrder: async (orderId) => {
    const order = await OrderModel.findById(orderId).populate("items.productId");
    return order ? order.items : [];
  },

  // Delete order item
  delete: async (orderId, itemIndex) => {
    const order = await OrderModel.findById(orderId);
    if (order) {
      order.items.splice(itemIndex, 1);
      await order.save();
    }
    return true;
  }
};

module.exports = { Order, OrderItem };
