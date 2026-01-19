const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  details: { type: String }, 
  deadline: { type: Date }, 
  
  // SAFE UPDATE: Default ensures old tasks don't break
  section: { 
    type: String, 
    enum: ["BSCE-2A", "BSCE-2B"], 
    default: "BSCE-2B", // <--- THE SAFETY NET
    index: true 
  },

  priority: { 
    type: String, 
    enum: ["high", "medium", "low"], 
    default: "medium" 
  },
  type: { 
    type: String, 
    enum: ["quiz", "assignment", "task"], 
    default: "task" 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Task", TaskSchema);