const express = require("express");
const webpush = require("web-push");
const Subscription = require("../models/Subscription");
const router = express.Router();

// Configure web-push with your keys
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.MAILTO_URL,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// 1. Route to Save a User's Subscription
router.post("/subscribe", async (req, res) => {
  const subscription = req.body;
  
  try {
    // Save to MongoDB (upsert=true means update if exists, insert if new)
    await Subscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      subscription,
      { upsert: true, new: true }
    );
    res.status(201).json({ message: "Subscription saved!" });
  } catch (error) {
    console.error("Subscription Error:", error);
    res.status(500).json({ error: "Failed to save subscription" });
  }
});

// 2. Helper function to send notifications (We will call this later from other files)
// We don't export a route for this, we export the function itself.
module.exports = { router, webpush, Subscription };