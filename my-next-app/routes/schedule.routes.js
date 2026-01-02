const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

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

module.exports = router;
