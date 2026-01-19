const axios = require('axios');

// 🟢 CONFIGURATION: Only these sections will be saved.
// If you want to add "BSCE-3A" later, just add it to this list!
const TARGET_SECTIONS = [
    "BSCE-2A", 
    "BSCE-2B"
];

const SHEET_ID = "1sivXTIf9JvaqP2k6B7-468SyZXTcOAvKyyVW4HJRxeQ";

const SHEETS = [
  { day: "MONDAY", gid: "212334121" },
  { day: "TUESDAY", gid: "194541049" },
  { day: "WEDNESDAY", gid: "1763686045" },
  { day: "THURSDAY", gid: "1603164899" },
  { day: "FRIDAY", gid: "1836512926" },
];

async function fetchAllDays() {
    const allSchedule = [];
    console.log("--- STARTING FETCH (TARGET SECTIONS ONLY) ---");

    for (const sheet of SHEETS) {
        const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${sheet.gid}`;
        const day = sheet.day;

        try {
            const res = await axios.get(url);
            let data = res.data;
            data = data.substring(data.indexOf('(') + 1, data.lastIndexOf(')'));
            const parsed = JSON.parse(data);
            const rows = parsed.table.rows;

            // 1. Precise Time Row Detection
            let timeRowIndex = -1;
            rows.forEach((row, index) => {
                if (index > 8) return; 
                const rowStr = JSON.stringify(row);
                if (/[0-9]{1,2}:[0-9]{2}/.test(rowStr)) { 
                    timeRowIndex = index;
                }
            });

            if (timeRowIndex === -1) timeRowIndex = 2; // Default

            // 2. Build Time Map
            const rawTimes = rows[timeRowIndex].c.map(c => c?.v || "");
            const slotTimes = rawTimes.map(t => {
                if (typeof t === "string" && /[0-9]{1,2}:[0-9]{2}/.test(t)) return t;
                return null; 
            });

            // 3. Process Rows
            rows.forEach((row, rowIndex) => {
                if (rowIndex <= timeRowIndex + 1) return; 

                const venue = row.c[0]?.v || "Unknown Venue";

                for (let colIndex = 0; colIndex < row.c.length; colIndex++) {
                    const cell = row.c[colIndex];
                    if (!cell || !cell.v || colIndex === 0) continue;

                    // ✅ FIX: Define cellText BEFORE using it
                    const cellText = cell.v;

                    // --- 🔍 SECTION DETECTION LOGIC START ---
                    
                    // 1. Check if the cell text contains "BSCE-" followed by a number and letter
                    const match = cellText.match(/BSCE-(\d[A-Z])/i);
                    
                    // 2. If it's not a BSCE class, skip it immediately
                    if (!match) continue;

                    // 3. Normalize the name (e.g., "BSCE-2a" -> "BSCE-2A")
                    const classCode = match[1].toUpperCase();
                    const normalizedSection = `BSCE-${classCode}`;

                    // 4. STRICT FILTER: Is this section in our ALLOWED list?
                    if (!TARGET_SECTIONS.includes(normalizedSection)) {
                        continue; // If it's "BSCE-1A" and we only want 2A/2B, skip!
                    }

                    // --- 🔍 SECTION DETECTION LOGIC END ---

                    const isLab = cellText.toLowerCase().includes("lab");
                    
                    // --- Lab Span Logic ---
                    let spans = 1;
                    if (isLab) {
                        let nextIdx = colIndex + 1;
                        while (nextIdx < row.c.length) {
                            if (spans >= 3) break; 
                            const nextCell = row.c[nextIdx];
                            const isEmpty = !nextCell || !nextCell.v || (typeof nextCell.v === 'string' && nextCell.v.trim() === "");
                            if (isEmpty) { spans++; nextIdx++; } else break; 
                        }
                    }

                    // --- Time Logic ---
                    const startSlotStr = slotTimes[colIndex];
                    const endSlotIdx = colIndex + spans - 1;
                    const safeEndIdx = Math.min(endSlotIdx, slotTimes.length - 1);
                    const endSlotStr = slotTimes[safeEndIdx];

                    let finalTime = startSlotStr || "Unknown";
                    if (startSlotStr && endSlotStr && startSlotStr.includes("-") && endSlotStr.includes("-")) {
                        const startTime = startSlotStr.split("-")[0].trim();
                        const endTime = endSlotStr.split("-")[1].trim();
                        if (startTime && endTime) finalTime = `${startTime} - ${endTime}`;
                    } else if (startSlotStr && !endSlotStr) {
                         finalTime = startSlotStr;
                    }

                    // --- Clean Instructor/Details ---
                    let instructor = cellText;
                    instructor = instructor.replace(/BSCE-\d[A-Z]/gi, ""); 
                    instructor = instructor.replace(/\b(Lab|Lecture)\b/gi, "");
                    instructor = instructor.replace(/\+\s*[A-Z]{3,4}-[0-9][A-Z]\s*/g, ""); 
                    instructor = instructor.trim();
                    instructor = instructor.replace(/^[\s,.\-]+/, "");

                    // ✅ PUSH TO ARRAY
                    allSchedule.push({
                        section: normalizedSection, // This is now guaranteed to be defined
                        day,
                        venue,
                        time: finalTime, 
                        instructor: instructor,
                        details: cellText, 
                        updatedAt: new Date()
                    });
                }
            });

        } catch (err) {
            console.error(`Failed to fetch ${day}`, err.message);
        }
    }
    console.log(`--- FETCH COMPLETE. Found ${allSchedule.length} entries ---`);
    return allSchedule;
}

module.exports = { fetchAllDays };