const express = require("express");
const bcrypt = require("bcryptjs");
// Import the new 'updateUser' tool
const { findUserByEmail, createUser, updateUser } = require("../models/user");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email/Password required" });
    }

    if (!email.endsWith("@nu.edu.pk")) {
      return res.status(403).json({ success: false, message: "Only @nu.edu.pk allowed." });
    }

    let user = await findUserByEmail(email);

    if (!user) {
      // --- NEW USER ---
      console.log(`🆕 Creating Account: ${email}`);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = await createUser({
        email,
        password: hashedPassword,
        name: name || email.split("@")[0],
        role: "student",
      });

    } else {
      // --- RETURNING USER ---
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: "Invalid credentials" });

      // === FIX: FORCE UPDATE NAME ===
      // If user typed a name, and it's different from the DB, force update it.
      if (name && user.name !== name) {
        console.log(`🔄 Updating name from "${user.name}" to "${name}"`);
        // This updates the DB and returns the NEW user object immediately
        user = await updateUser(email, { name: name });
      }
    }

    // Send back the user (which now definitely has the new name)
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name, // This will be "Habib"
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;