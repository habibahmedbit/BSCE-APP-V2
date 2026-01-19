const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema({
  endpoint: { type: String, unique: true, required: true },
  keys: {
    p256dh: { type: String, required: true },
    auth: { type: String, required: true },
  },
  
  // SAFE UPDATE: Don't break existing push notifications
  section: { 
    type: String, 
    enum: ["BSCE-2A", "BSCE-2B"],
    default: "BSCE-2B", 
    index: true
  },
  
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Subscription", SubscriptionSchema);