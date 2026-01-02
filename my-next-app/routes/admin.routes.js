const express = require("express");
const router = express.Router();
const Announcement = require("../models/announcement");
const Task = require("../models/task");
const { findUserByEmail } = require("../models/user"); // Re-use your user helper

// MIDDLEWARE: Check if user is Admin
// Real apps use tokens (JWT), but for now, we will send the user's email in the headers to check.
const checkAdmin = async (req, res, next) => {
  const userEmail = req.headers["user-email"]; 
  if (!userEmail) return res.status(401).json({ error: "Unauthorized" });

  const user = await findUserByEmail(userEmail);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  next();
};

// --- ANNOUNCEMENTS ---

// GET all announcements (Public)
router.get("/announcements", async (req, res) => {
  const list = await Announcement.find().sort({ createdAt: -1 });
  res.json(list);
});

// ADD Announcement (Admin Only)
router.post("/announcements", checkAdmin, async (req, res) => {
  try {
    const newItem = await Announcement.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Announcement (Admin Only)
router.delete("/announcements/:id", checkAdmin, async (req, res) => {
  await Announcement.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// --- TASKS ---

// GET all tasks (Public)
router.get("/tasks", async (req, res) => {
  const list = await Task.find().sort({ createdAt: -1 });
  res.json(list);
});

// ADD Task (Admin Only)
router.post("/tasks", checkAdmin, async (req, res) => {
  try {
    const newItem = await Task.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Task (Admin Only)
router.delete("/tasks/:id", checkAdmin, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;