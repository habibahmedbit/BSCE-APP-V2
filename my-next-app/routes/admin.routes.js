const express = require("express");
const router = express.Router();
const Announcement = require("../models/announcement");
const Task = require("../models/task");
const { findUserByEmail } = require("../models/user");


const checkAdmin = async (req, res, next) => {
  const userEmail = req.headers["user-email"]; 
  if (!userEmail) return res.status(401).json({ error: "Unauthorized" });

  const user = await findUserByEmail(userEmail);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  next();
};


router.get("/announcements", async (req, res) => {
  const list = await Announcement.find().sort({ createdAt: -1 });
  res.json(list);
});

router.post("/announcements", checkAdmin, async (req, res) => {
  try {
    const newItem = await Announcement.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/announcements/:id", checkAdmin, async (req, res) => {
  await Announcement.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.get("/tasks", async (req, res) => {
  const list = await Task.find().sort({ createdAt: -1 });
  res.json(list);
});

router.post("/tasks", checkAdmin, async (req, res) => {
  try {
    const newItem = await Task.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/tasks/:id", checkAdmin, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;