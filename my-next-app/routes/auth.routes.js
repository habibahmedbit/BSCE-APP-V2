const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken"); // ✅ REQUIRED for keeping user logged in
const { findUserByEmail, createUser, updateUser } = require("../models/user");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password, name, section } = req.body;

    // 1. Basic Validation
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email/Password required" });
    }

    if (!email.endsWith("@nu.edu.pk")) {
      return res.status(403).json({ success: false, message: "Only @nu.edu.pk allowed." });
    }

    let user = await findUserByEmail(email);

    // 2. CASE A: New User (Create Account)
    if (!user) {
      console.log(`🆕 Creating Account: ${email}`);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = await createUser({
        email,
        password: hashedPassword,
        name: name || email.split("@")[0],
        role: "student",
        section: section || "BSCE-2B" // ✅ Save section on creation
      });

    } 
    // 3. CASE B: Existing User (Login & Update)
    else {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: "Invalid credentials" });
      
      // 🟢 DETECT UPDATES
      // We collect all changes (section or name) into one object
      const updates = {};
      let needsUpdate = false;

      // Check if section changed (and is valid)
      if (section && ["BSCE-2A", "BSCE-2B"].includes(section) && user.section !== section) {
        updates.section = section;
        needsUpdate = true;
        console.log(`🔄 Updating section for ${user.email}: ${user.section} -> ${section}`);
      }

      // Check if name changed
      if (name && user.name !== name) {
        updates.name = name;
        needsUpdate = true;
      }

      // 💾 SAVE TO DB
      if (needsUpdate) {
        user = await updateUser(email, updates); // ✅ This actually saves it to MongoDB
      }
    }

    // 4. Generate JWT Token (Critical for Schedule Access)
    // We include the section in the token so the frontend knows it immediately
    const token = jwt.sign(
      { id: user._id, section: user.section }, 
      process.env.JWT_SECRET || "secret", 
      { expiresIn: "7d" }
    );

    // 5. Response
    res.json({
      success: true,
      token, // ✅ Frontend needs this!
      user: {
        id: user._id,
        name: user.name, 
        email: user.email,
        role: user.role,
        section: user.section // This will now be the updated section
      }
    });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;