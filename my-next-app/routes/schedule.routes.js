const express = require("express");
const router = express.Router();
const ClassSession = require("../models/ClassSession");
const { syncSection } = require("../services/schedule.sync");

// ---------------------------------------------------------
// 1. GET ROUTE: Read the Timetable
// ---------------------------------------------------------
router.get("/", async (req, res) => {
  try {
    // 1. Determine which section to fetch
    // Priority: Query Param (?section=BSCE-2A) -> User Token -> Default
    const section = req.query.section || (req.user && req.user.section) || "BSCE-2A";

    console.log(`🔍 API: Searching for classes with Section: "${section}"`);

    // 2. Fetch strictly matching that section
    const classes = await ClassSession.find({ section: section })
        .sort({ dayOrder: 1, startTimeInt: 1 });

    // 3. DEBUG: If empty, tell us why
    if (classes.length === 0) {
        // Check if DB is totally empty
        const totalCount = await ClassSession.countDocuments();
        console.log(`⚠️ No classes found for ${section}. Total docs in DB: ${totalCount}`);
        
        return res.json({ 
            message: `No classes found for ${section}`, 
            debug_total_in_db: totalCount,
            data: [] 
        });
    }

    console.log(`✅ API: Found ${classes.length} classes for ${section}`);
    
    // 4. Return Data
    res.json({
        section: section,
        data: classes
    });

  } catch (err) {
    console.error("❌ API ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// 2. POST ROUTE: Force Save to Database (Sync)
// ---------------------------------------------------------
router.post("/sync", async (req, res) => {
    try {
        console.log("🚀 API: Starting Manual Sync...");
        const data = await syncSection(); // This calls your Service to scrape Excel & Save to DB
        res.json({ message: "Sync Complete", count: data.length });
    } catch (err) {
        console.error("❌ Sync Failed:", err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;