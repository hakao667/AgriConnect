const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["buyer", "seller"],
      required: [true, "Please specify a role"],
    },
    phone: String,
    address: String,
    avatar: String,
    bio: String,
    location: String,
  },
  {
    timestamps: true,
  }
);

const UserModel = mongoose.model("User", userSchema);

const User = {
  // Create a new user
  create: async (userData) => {
    const user = await UserModel.create(userData);
    return user.toObject();
  },

  // Find user by email
  findByEmail: async (email) => {
    return await UserModel.findOne({ email }).select('+password');
  },

  // Find user by ID
  findById: async (id) => {
    return await UserModel.findById(id);
  },

  // Find all users of a role
  findByRole: async (role) => {
    return await UserModel.find({ role });
  },

  // Update user
  update: async (id, updates) => {
    const allowedFields = ["name", "email", "phone", "address", "avatar", "bio", "location"];
    const filteredUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        filteredUpdates[key] = value;
      }
    }
    return await UserModel.findByIdAndUpdate(id, filteredUpdates, { new: true });
  },

  // Delete user
  delete: async (id) => {
    await UserModel.findByIdAndDelete(id);
    return true;
  }
};

module.exports = User;
