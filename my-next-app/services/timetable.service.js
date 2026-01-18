const axios = require('axios');
const SHEET_ID = "1sivXTIf9JvaqP2k6B7-468SyZXTcOAvKyyVW4HJRxeQ";

const SHEETS = [
  { day: "MONDAY", gid: "212334121" },
  { day: "TUESDAY", gid: "194541049" },
  { day: "WEDNESDAY", gid: "1763686045" },
  { day: "THURSDAY", gid: "1603164899" },
  { day: "FRIDAY", gid: "1836512926" },
];

async function fetchBSCE1BAllDays() {
    const allSchedule = [];
    console.log("--- STARTING FETCH ---");

    for (const sheet of SHEETS) {
        const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${sheet.gid}`;
        const day = sheet.day;

        try {
            const res = await axios.get(url);
            let data = res.data;
            data = data.substring(data.indexOf('(') + 1, data.lastIndexOf(')'));
            const parsed = JSON.parse(data);
            const rows = parsed.table.rows;

            // --- DEBUG 1: FIND THE TIME ROW ---
            // We search for a row that has a time format like "08:00" or "8:00"
            let timeRowIndex = -1;
            rows.forEach((row, index) => {
                if (index > 5) return; // Optimization: Time row is usually near the top
                const rowStr = JSON.stringify(row);
                // Look for patterns like "08:00" or "09:00" or "8:30"
                if (rowStr.includes(":00") || rowStr.includes(":30") || rowStr.includes(":50")) {
                    timeRowIndex = index;
                }
            });

            if (timeRowIndex === -1) {
                console.log(`[${day}] WARNING: Could not find a row with times! using default index 2.`);
                timeRowIndex = 2; // Fallback
            } else {
                console.log(`[${day}] Found Times at Row Index: ${timeRowIndex}`);
            }

            // Get Raw Times
            const rawTimes = rows[timeRowIndex].c.map(c => c?.v || "");
            
            // Fill Forward Times
            let lastValidTime = "";
            const slotTimes = rawTimes.map(t => {
                if (t && typeof t === "string" && (t.includes("-") || t.includes(":"))) {
                    lastValidTime = t;
                    return t;
                }
                return lastValidTime;
            });

            console.log(`[${day}] Times detected:`, slotTimes.slice(0, 5)); // Log first 5 times to check

            rows.forEach((row, rowIndex) => {
                if (rowIndex <= timeRowIndex + 1) return; // Skip headers

                const venue = row.c[0]?.v || "Unknown Venue";

                row.c.forEach((cell, colIndex) => {
                    if (!cell || !cell.v || colIndex === 0) return;

                    if (cell.v.includes("BSCE-2B")) {
                        const cellText = cell.v;
                        
                        // --- DEBUG 2: INSTRUCTOR EXTRACTION ---
                        // 1. Split by Class Name
                        const parts = cellText.split("BSCE-2B");
                        let instructor = "";
                        let subject = parts[0].trim(); // Everything before BSCE-2B

                        if (parts.length > 1) {
                            let rawRightSide = parts[1]; // " + BSEE-1C Ms. Tahira"
                            
                            // 2. Remove other class codes like "+ BSEE-1C"
                            // This Regex removes " + BXXX-1X" patterns
                            rawRightSide = rawRightSide.replace(/\+\s*[A-Z]{3,4}-[0-9][A-Z]\s*/g, "");
                            
                            // 3. Clean up
                            instructor = rawRightSide.trim();
                        }

                        // Log if we are missing the instructor
                        if (!instructor) console.log(`[Parser] Failed to extract instructor from: "${cellText}"`);

                        allSchedule.push({
                            day,
                            venue,
                            time: slotTimes[colIndex] || "Unknown", // The mapped time
                            instructor: instructor,
                            details: cellText,
                            updatedAt: new Date()
                        });
                    }
                });
            });

        } catch (err) {
            console.error(`Failed to fetch ${day}`, err.message);
        }
    }

    console.log(`--- FETCH COMPLETE. Found ${allSchedule.length} entries ---`);
    return allSchedule;
}

module.exports = { fetchBSCE1BAllDays };