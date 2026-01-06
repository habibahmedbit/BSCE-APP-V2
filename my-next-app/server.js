require('dotenv').config();
const express = require('express');
const cors = require('cors');

// --- 1. ROBUST DATABASE IMPORT ---
// We import whatever is in db.js
const dbImport = require('./db');

// "Fail-Safe": Check if the function is named 'connectDB' inside the import, 
// or if the import itself is the function.
const connectDB = dbImport.connectDB || dbImport; 

const app = express();

// --- 2. MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use('/api/gcr', require('./routes/gcr.routes'));

// --- 3. CONNECT TO DATABASE ---
if (typeof connectDB === 'function') {
  connectDB();
} else {
  console.error("❌ ERROR: connectDB is still not a function.");
  console.error("   It is currently type:", typeof connectDB);
  console.error("   Please check your db.js file exports.");
}

// --- 4. ROUTES ---
// We wrap these in try/catch so one bad file doesn't crash the whole server
try {
  app.use('/api/auth', require('./routes/auth.routes'));
  app.use('/api/admin', require('./routes/admin.routes'));
  
  // Based on your screenshot, this is the correct path
  app.use('/api/schedule', require('./routes/schedule.routes')); 
} catch (error) {
  console.error("⚠️ Route Loading Error:", error.message);
}

// --- 5. START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`   - Schedule Routes: /api/schedule`);
});
