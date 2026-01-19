const express = require("express");
const router = express.Router();
const Announcement = require("../models/announcement"); 

// POST: Create Announcement
router.post("/", async (req, res) => {
  try {
    const newAnnouncement = new Announcement(req.body); // req.body includes 'section'
    await newAnnouncement.save();
    res.status(201).json(newAnnouncement);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: Fetch Announcements (Filtered by Section)

router.get("/", async (req, res) => {
  try {
    const { section } = req.query; // Captures ?section=... from the URL

    // 1. Diagnostic Log
    console.log("Announcement query for section:", section);

    // 2. Safety: If no section is provided, return an empty list
    if (!section) {
      return res.json([]);
    }

    // 3. THE STRICT FILTER: 
    // This tells MongoDB to return only documents where the section matches exactly.
    const announcements = await Announcement.find({ section: section }).sort({ createdAt: -1 });

    console.log(`Successfully found ${announcements.length} announcements for ${section}`);
    
    res.json(announcements);
  } catch (err) {
    console.error("Announcement Fetch Error:", err);
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});
// DELETE: Remove Announcement
router.delete("/:id", async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;