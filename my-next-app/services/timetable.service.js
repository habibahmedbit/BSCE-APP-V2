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

            
            let timeRowIndex = -1;
            rows.forEach((row, index) => {
                if (index > 5) return; 
                const rowStr = JSON.stringify(row);
                if (rowStr.includes(":00") || rowStr.includes(":30") || rowStr.includes(":50")) {
                    timeRowIndex = index;
                }
            });

            if (timeRowIndex === -1) {
                console.log(`[${day}] WARNING: Could not find a row with times! using default index 2.`);
                timeRowIndex = 2; 
            } else {
                console.log(`[${day}] Found Times at Row Index: ${timeRowIndex}`);
            }

            const rawTimes = rows[timeRowIndex].c.map(c => c?.v || "");
            
            let lastValidTime = "";
            const slotTimes = rawTimes.map(t => {
                if (t && typeof t === "string" && (t.includes("-") || t.includes(":"))) {
                    lastValidTime = t;
                    return t;
                }
                return lastValidTime;
            });

            console.log(`[${day}] Times detected:`, slotTimes.slice(0, 5)); 

            rows.forEach((row, rowIndex) => {
                if (rowIndex <= timeRowIndex + 1) return;

                const venue = row.c[0]?.v || "Unknown Venue";

                row.c.forEach((cell, colIndex) => {
                    if (!cell || !cell.v || colIndex === 0) return;

                    if (cell.v.includes("BSCE-2B")) {
                        const cellText = cell.v;
                        
                        const parts = cellText.split("BSCE-2B");
                        let instructor = "";
                        let subject = parts[0].trim(); 

                        if (parts.length > 1) {
                            let rawRightSide = parts[1]; 
                            rawRightSide = rawRightSide.replace(/\+\s*[A-Z]{3,4}-[0-9][A-Z]\s*/g, "");
                            
                            instructor = rawRightSide.trim();
                        }

                        if (!instructor) console.log(`[Parser] Failed to extract instructor from: "${cellText}"`);

                        allSchedule.push({
                            day,
                            venue,
                            time: slotTimes[colIndex] || "Unknown", 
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