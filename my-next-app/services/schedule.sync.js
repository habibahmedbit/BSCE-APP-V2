const ClassSession = require("../models/ClassSession");
const { fetchAllDays } = require("./timetable.service");

const DAY_MAP = {
  MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7
};

// Helper to turn "09:45" into 945 for sorting
function getStartTimeInt(timeStr) {
  if (!timeStr) return 9999;
  // Grab the first part of "09:45 - 10:30"
  const startPart = timeStr.split("-")[0].trim();
  const [h, m] = startPart.split(":").map(Number);
  if (isNaN(h)) return 9999;
  
  let hours = h;
  // 1 PM to 6 PM fix
  if (hours >= 1 && hours <= 6) hours += 12;
  
  return hours * 100 + (m || 0);
}

const syncSection = async () => {
  console.log("🚀 SYNC STARTED: Using Timetable Service...");

  try {
    // 1. Fetch Data using your Smart Service
    const rawData = await fetchAllDays();

    if (!rawData || rawData.length === 0) {
        console.log("⚠️ No data found. Check spreadsheet permissions or GIDs.");
        return;
    }

    // 2. Format Data for Database
    const dbData = rawData.map(item => {
        // Parse time: "09:45 - 11:15"
        const parts = item.time.split("-");
        const start = parts[0] ? parts[0].trim() : "00:00";
        const end = parts[1] ? parts[1].trim() : "00:00";

        return {
            section: item.section, // e.g., "BSE-2B"
            day: item.day,
            dayOrder: DAY_MAP[item.day.toUpperCase()] || 8,
            subject: item.subject,
            room: item.room,
            instructor: item.instructor,
            startTime: start,
            endTime: end,
            startTimeInt: getStartTimeInt(item.time),
            type: item.type
        };
    });

    // 3. Save to MongoDB
    // We clear the old data first to avoid duplicates
    await ClassSession.deleteMany({});
    console.log("🗑️ Cleared old schedule.");

    await ClassSession.insertMany(dbData);
    console.log(`✅ SUCCESS: Saved ${dbData.length} classes to database!`);

  } catch (error) {
    console.error("❌ Sync Error:", error);
  }
};

module.exports = { syncSection };