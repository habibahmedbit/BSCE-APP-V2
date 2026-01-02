const mongoose = require("mongoose");
const { fetchBSCE1BAllDays } = require("./timetable.service");

const DAY_MAP = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
  SUNDAY: 7
};

/**
 * Convert time like "08:55-09:45" → 855
 */
function getStartTimeInt(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return 9999;
  // Only take first part of range
  const time = timeStr.split("-")[0];
  const match = time.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 9999;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  // Assume times 1–6 are PM
  if (hours >= 1 && hours <= 6 && hours !== 12) hours += 12;

  return hours * 100 + minutes;
}

/**
 * Extract instructor name from details
 */
function extractInstructor(details = "") {
  if (!details) return "";

  // Remove newlines
  details = details.replace(/\n/g, " ").trim();

  // Remove class codes and known prefixes
  details = details.replace(
    /\b(IST|AC|ENG|ICP|OHS|BSCE-[0-9][A-Z]|BSEE-[0-9][A-Z]|\+)\b/g,
    ""
  );

  // Remove multiple spaces
  details = details.replace(/\s{2,}/g, " ");

  // Match optional title + name at the end
  const match = details.match(/(Engr\.|Dr\.|Ms\.)?\s*([A-Za-z\s]+)$/i);
  if (match) return match[0].trim();

  return details;
}

async function syncBSCE1B() {
  console.log("🔄 SYNC STARTED: Fetching from Google Sheets...");

  const db = mongoose.connection.db;
  const collection = db.collection("bsce_1b_schedule");

  let schedule = [];
  try {
    schedule = await fetchBSCE1BAllDays();
  } catch (err) {
    console.error("❌ Failed to fetch schedule:", err.message);
    return;
  }

  if (!schedule || schedule.length === 0) {
    console.log("⚠️ No schedule data fetched");
    return;
  }

  const enrichedSchedule = schedule.map(item => ({
    day: item.day?.trim() || "",
    venue: item.venue?.trim() || "",
    time: item.time?.trim() || "",
    details: item.details?.trim() || "",
    instructor: extractInstructor(item.details),
    dayOrder: DAY_MAP[item.day?.toUpperCase()] || 99,
    startTimeInt: getStartTimeInt(item.time),
    updatedAt: new Date()
  }));

  // Sort by day first, then by start time
  enrichedSchedule.sort((a, b) => {
    if (a.dayOrder !== b.dayOrder) return a.dayOrder - b.dayOrder;
    return a.startTimeInt - b.startTimeInt;
  });

  // Replace old data in MongoDB
  try {
    await collection.deleteMany({});
    await collection.insertMany(enrichedSchedule);
    console.log(
      `✅ SUCCESS: Synced ${enrichedSchedule.length} entries into MongoDB`
    );
  } catch (err) {
    console.error("❌ Failed to save schedule to DB:", err.message);
  }
}

module.exports = { syncBSCE1B };
