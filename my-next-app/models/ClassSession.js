const mongoose = require("mongoose");

const classSessionSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  code: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  day: { type: String, required: true },
  room: { type: String, required: true },
  type: { type: String, enum: ["Lecture", "Lab"], default: "Lecture" }
});

module.exports = mongoose.model("ClassSession", classSessionSchema);