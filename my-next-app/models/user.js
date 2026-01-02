const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "student" },
});

// Check if model exists before compiling to avoid overwrite errors
const User = mongoose.models.User || mongoose.model("User", UserSchema);

// 1. Find User
const findUserByEmail = (email) => {
  return User.findOne({ email });
};

// 2. Create User
const createUser = (userData) => {
  return User.create(userData);
};

// 3. NEW: Force Update User
const updateUser = (email, updates) => {
  // This forces MongoDB to find the email and update the fields provided
  return User.findOneAndUpdate({ email }, updates, { new: true });
};

module.exports = { findUserByEmail, createUser, updateUser };