// routes/sync.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// Import your custom service
const { fetchBSCE1BAllDays } = require("../timetable.service");

// --- HELPER: For Sorting Only ---
const DAY_MAP = {
  MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7
};

function getStartTimeInt(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return 9999;
  // Takes "08:00-09:00" and returns 800
  const time = timeStr.split("-")[0].trim();
  const match = time.match(/(\d{1,2})[:.](\d{2})/); // Matches 8:00 or 8.00
  if (!match) return 9999;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  // Simple logic: if hour is 1-6, assume PM (13:00-18:00)
  // unless it's 12 (12 PM)
  if (hours >= 1 && hours <= 6) hours += 12;

  return hours * 100 + minutes;
}

// --- MAIN SYNC ROUTE ---
router.post("/timetable", async (req, res) => {
  console.log("🔄 SYNC REQUEST RECEIVED");

  try {
    // 1. Fetch data using your existing axios service
    const schedule = await fetchBSCE1BAllDays();
    
    if (!schedule || schedule.length === 0) {
      return res.status(404).json({ error: "No classes found. Check sheet ID or class name." });
    }

    // 2. Add Sorting Data (dayOrder & startTimeInt)
    // We don't need to re-extract instructor/venue because your service already did it!
    const enrichedSchedule = schedule.map(item => ({
      ...item, // Keep day, venue, time, instructor, details from your service
      dayOrder: DAY_MAP[item.day?.toUpperCase()] || 99,
      startTimeInt: getStartTimeInt(item.time),
      updatedAt: new Date()
    }));

    // 3. Sort the data (Monday first, then by time)
    enrichedSchedule.sort((a, b) => {
      if (a.dayOrder !== b.dayOrder) return a.dayOrder - b.dayOrder;
      return a.startTimeInt - b.startTimeInt;
    });

    // 4. Save to MongoDB
    // Ensure you are using the correct Collection Name
    const db = mongoose.connection.db;
    const collection = db.collection("bsce_1b_schedule"); // ⚠️ CHECK: Is this your actual collection name?

    await collection.deleteMany({}); // Clear old data
    const result = await collection.insertMany(enrichedSchedule); // Insert new

    console.log(`✅ SUCCESS: Saved ${result.insertedCount} classes to DB.`);
    
    res.json({ 
      success: true, 
      count: result.insertedCount, 
      message: "Sync complete" 
    });

  } catch (err) {
    console.error("❌ SYNC FAILED:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
});

module.exports = router;