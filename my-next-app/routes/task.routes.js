const express = require("express");
const router = express.Router();
const webpush = require("web-push");
const Task = require("../models/task"); 
const Subscription = require("../models/Subscription");

// POST: Create Task + Send Notification
router.post("/", async (req, res) => {
  try {
    const newTask = new Task(req.body);
    await newTask.save();

    // TRIGGER NOTIFICATION
    const subscriptions = await Subscription.find();
    
    // Format the date nicely (e.g., "Mon, Jan 12")
    const dateString = new Date(newTask.deadline).toLocaleDateString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric'
    });

    const notificationPayload = JSON.stringify({
      title: `📝 New ${newTask.priority.toUpperCase()} Priority Task`,
      body: `${newTask.title} - Due: ${dateString}`,
      url: "/tasks"
    });

    const sendPromises = subscriptions.map(sub => 
      webpush.sendNotification(sub, notificationPayload).catch(err => console.error(err))
    );
    await Promise.all(sendPromises);

    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: Fetch Tasks
router.get("/", async (req, res) => {
  try {
    // Sort by deadline so nearest tasks show first
    const tasks = await Task.find().sort({ deadline: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;