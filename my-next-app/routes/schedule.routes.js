const express = require("express");
const mongoose = require("mongoose");
// Import the sync logic you already wrote
const { syncBSCE1B } = require("../services/schedule.sync");

const router = express.Router();

// 1. GET Route: Fetch schedule (Existing)
router.get("/", async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const data = await db
      .collection("bsce_1b_schedule")
      .find({})
      .sort({ dayOrder: 1, startTimeInt: 1 })
      .toArray();

    res.json(data);
  } catch (err) {
    console.error("❌ API ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

// 2. POST Route: Trigger Sync (NEW - This fixes the button!)
router.post("/sync", async (req, res) => {
  try {
    console.log("👉 Sync requested via API...");
    await syncBSCE1B(); // Calls your Google Sheets logic
    res.status(200).json({ message: "Sync successful" });
  } catch (error) {
    console.error("❌ Sync failed:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;