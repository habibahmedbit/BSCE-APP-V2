const mongoose = require("mongoose");

let isConnected = false; 

async function connectDB() {
  if (isConnected) {
    console.log("⚠️ Already connected to MongoDB");
    return;
  }

  try {
    if (!process.env.MONGO_URI) {
      throw new Error("❌ MONGO_URI not found in .env file");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "test", 
    });

    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error.message);
    process.exit(1); 
  }
}

module.exports = { connectDB };