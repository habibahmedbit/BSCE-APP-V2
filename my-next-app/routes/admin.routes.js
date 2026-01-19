const express = require("express");
const router = express.Router();
const Announcement = require("../models/announcement"); // Ensure filename casing matches your system
const Task = require("../models/task");
const { findUserByEmail } = require("../models/user"); // Assuming 'User' is exported from here

// --- MIDDLEWARE: CHECK ADMIN ---
const checkAdmin = async (req, res, next) => {
  const userEmail = req.headers["user-email"]; 
  if (!userEmail) return res.status(401).json({ error: "Unauthorized" });

  const user = await findUserByEmail(userEmail);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  next();
};

// ==========================================
//             ANNOUNCEMENTS
// ==========================================

// GET: Fetch Announcements (Filtered by Section)
router.get("/announcements", async (req, res) => {
  const { section } = req.query; 
  
  if (!section) {
     return res.json([]); 
  }

  const list = await Announcement.find({ section: section }).sort({ createdAt: -1 });
  res.json(list);
});

// POST: Create Announcement (Must have Section)
router.post("/announcements", checkAdmin, async (req, res) => {
  try {
    // 🔒 Validation: Ensure section is provided
    if (!req.body.section) {
        return res.status(400).json({ error: "Section is required" });
    }

    const newItem = await announcement.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Announcement
router.delete("/announcements/:id", checkAdmin, async (req, res) => {
  try {
    await announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
//                  TASKS
// ==========================================

// GET: Fetch Tasks (Filtered by Section)
router.get("/tasks", async (req, res) => {
  const { section } = req.query; 

  if (!section) {
     return res.json([]); 
  }
  const list = await Task.find({ section: section }).sort({ createdAt: -1 });
  res.json(list);
});

router.post("/tasks", checkAdmin, async (req, res) => {
  try {
    if (!req.body.section) {
        return res.status(400).json({ error: "Section is required" });
    }

    const newItem = await task.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/tasks/:id", checkAdmin, async (req, res) => {
  try {
    await task.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;