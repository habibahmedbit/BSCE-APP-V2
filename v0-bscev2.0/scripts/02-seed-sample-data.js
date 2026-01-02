// This script seeds sample data including schedules and an admin account

const { MongoClient } = require("mongodb")
const bcrypt = require("bcryptjs")

const uri = process.env.MONGODB_URI

if (!uri) {
  console.error("MONGODB_URI environment variable is not set")
  process.exit(1)
}

async function seedData() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db("student-companion")

    // Create admin user
    const adminEmail = "admin@nu.edu.pk"
    const existingAdmin = await db.collection("users").findOne({ email: adminEmail })

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 10)
      await db.collection("users").insertOne({
        email: adminEmail,
        password: hashedPassword,
        name: "Admin User",
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      console.log("Admin user created: admin@nu.edu.pk / admin123")
    } else {
      console.log("Admin user already exists")
    }

    // Seed class schedules
    const schedules = [
      {
        day: "Monday",
        time: "09:00 AM",
        subject: "Data Structures",
        venue: "EB 203",
        instructor: "Dr. Ahmed",
        color: "bg-purple-100",
      },
      {
        day: "Monday",
        time: "11:00 AM",
        subject: "Digital Logic Design",
        venue: "EB 105",
        instructor: "Prof. Khan",
        color: "bg-blue-100",
      },
      {
        day: "Monday",
        time: "02:00 PM",
        subject: "Database Systems",
        venue: "CS Lab 1",
        instructor: "Dr. Ali",
        color: "bg-pink-100",
      },
      {
        day: "Tuesday",
        time: "09:00 AM",
        subject: "Computer Architecture",
        venue: "EB 201",
        instructor: "Dr. Hassan",
        color: "bg-green-100",
      },
      {
        day: "Tuesday",
        time: "01:00 PM",
        subject: "Software Engineering",
        venue: "EB 303",
        instructor: "Prof. Malik",
        color: "bg-yellow-100",
      },
      {
        day: "Wednesday",
        time: "10:00 AM",
        subject: "Data Structures",
        venue: "EB 203",
        instructor: "Dr. Ahmed",
        color: "bg-purple-100",
      },
      {
        day: "Wednesday",
        time: "02:00 PM",
        subject: "Digital Logic Design",
        venue: "EB 105",
        instructor: "Prof. Khan",
        color: "bg-blue-100",
      },
      {
        day: "Thursday",
        time: "09:00 AM",
        subject: "Database Systems",
        venue: "CS Lab 1",
        instructor: "Dr. Ali",
        color: "bg-pink-100",
      },
      {
        day: "Thursday",
        time: "11:30 AM",
        subject: "Computer Architecture",
        venue: "EB 201",
        instructor: "Dr. Hassan",
        color: "bg-green-100",
      },
      {
        day: "Friday",
        time: "10:00 AM",
        subject: "Software Engineering",
        venue: "EB 303",
        instructor: "Prof. Malik",
        color: "bg-yellow-100",
      },
    ]

    const existingSchedules = await db.collection("classSchedules").countDocuments()
    if (existingSchedules === 0) {
      await db.collection("classSchedules").insertMany(schedules)
      console.log("Class schedules seeded")
    } else {
      console.log("Class schedules already exist")
    }

    console.log("\nSample data seeded successfully!")
    console.log("You can now login with: admin@nu.edu.pk / admin123")
  } catch (error) {
    console.error("Error seeding data:", error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

seedData()
