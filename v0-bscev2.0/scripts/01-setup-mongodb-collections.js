// This script creates the initial MongoDB collections and indexes

const { MongoClient } = require("mongodb")

const uri = process.env.MONGODB_URI

if (!uri) {
  console.error("MONGODB_URI environment variable is not set")
  process.exit(1)
}

async function setupCollections() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db("student-companion")

    // Create collections
    const collections = [
      "users",
      "tasks",
      "userTaskCompletions",
      "announcements",
      "classSchedules",
      "notificationSubscriptions",
    ]

    for (const collectionName of collections) {
      const collectionExists = await db.listCollections({ name: collectionName }).hasNext()
      if (!collectionExists) {
        await db.createCollection(collectionName)
        console.log(`Created collection: ${collectionName}`)
      } else {
        console.log(`Collection already exists: ${collectionName}`)
      }
    }

    // Create indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("userTaskCompletions").createIndex({ userId: 1, taskId: 1 }, { unique: true })
    await db.collection("notificationSubscriptions").createIndex({ userId: 1 })

    console.log("Indexes created successfully")

    console.log("\nMongoDB setup completed successfully!")
  } catch (error) {
    console.error("Error setting up MongoDB:", error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

setupCollections()
