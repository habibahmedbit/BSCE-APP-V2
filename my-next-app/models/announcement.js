const mongoose = require("mongoose");

const AnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  
  // SAFE UPDATE
  section: { 
    type: String, 
    enum: ["BSCE-2A", "BSCE-2B"], 
    default: "BSCE-2B",
    index: true 
  },

  priority: { 
    type: String, 
    enum: ["high", "medium", "low"], 
    default: "medium" 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Announcement", AnnouncementSchema);