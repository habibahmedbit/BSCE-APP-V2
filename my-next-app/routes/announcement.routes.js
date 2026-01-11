const express = require("express");
const router = express.Router();
const webpush = require("web-push");
const Announcement = require("../models/announcement"); 
const Subscription = require("../models/Subscription");

router.post("/", async (req, res) => {
  try {
    const newAnnouncement = new Announcement(req.body);
    await newAnnouncement.save();

    const subscriptions = await Subscription.find();
    
    let emoji = "📢";
    if (newAnnouncement.priority === "high") emoji = "🚨";
    if (newAnnouncement.priority === "low") emoji = "ℹ️";

    const notificationPayload = JSON.stringify({
      title: `${emoji} ${newAnnouncement.title}`, 
      body: newAnnouncement.message,
      url: "/" 
    });

    const sendPromises = subscriptions.map(sub => 
      webpush.sendNotification(sub, notificationPayload)
        .catch(err => {
          console.error("Error sending push:", err);
          if (err.statusCode === 410) Subscription.findByIdAndDelete(sub._id);
        })
    );
    await Promise.all(sendPromises);

    res.status(201).json(newAnnouncement);
  } catch (err) {
    console.error("Announcement Error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;