const axios = require('axios');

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
            const rawTimes = rows[timeRowIndex].c.map(c => {
                let val = c?.v || "";
                // Convert Google's fancy en-dashes (–) and em-dashes (—) into standard hyphens (-)
                if (typeof val === "string") {
                    val = val.replace(/[–—−]/g, "-");
                }
                return val;
            });
            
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

                    const cellText = cell.v;

                    // --- 🔍 SECTION DETECTION LOGIC START ---
                    
                    const match = cellText.match(/BSCE-(\d[A-Z])/i);
                    if (!match) continue;

                    const classCode = match[1].toUpperCase();
                    const normalizedSection = `BSCE-${classCode}`;

                    if (!TARGET_SECTIONS.includes(normalizedSection)) {
                        continue; 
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

                    // --- 🧹 CLEANING LOGIC (Fixed for Newlines) 🧹 ---
                    
                    // 1. Remove Subject Code (e.g. "CL1002-" or "CS1002 ")
                    // Keeps "Programming Fundamentals BSCE-2B..."
                    let cleanText = cellText.replace(/^\b[A-Z]{2}\d{4}\s*[-–]?\s*/, "").trim();

                    let instructor = "";

                    // CHECK 1: Is there a Newline? (As seen in your Screenshot)
                    if (cleanText.includes("\n")) {
                        const parts = cleanText.split("\n");
                        // Instructor is usually the last line
                        instructor = parts[parts.length - 1];
                    } 
                    // CHECK 2: Is there a "+"? (Old Format)
                    else if (cleanText.includes("+")) {
                        instructor = cleanText.split("+").pop();
                    }
                    // CHECK 3: Single line fallback (Split by Section Name)
                    else {
                        // Split by "BSCE-2A" or "BSCE-2B" to find what comes AFTER it
                        const splitBySection = cleanText.split(new RegExp(normalizedSection, 'i'));
                        if (splitBySection.length > 1) {
                            instructor = splitBySection[1];
                        } else {
                            instructor = cleanText; // Failed to separate
                        }
                    }

                    // Cleanup the extracted instructor name
                    instructor = instructor
                        .replace(/\b(Lab|Lecture)\b/gi, "") 
                        .replace(/^[\s,.\-+]+/, "") // Remove leading dots, commas, dashes, pluses
                        .trim();

                    // For "Details", we flatten newlines to spaces so it looks nice in one line
                    const flatDetails = cleanText.replace(/[\n\r]+/g, " ").replace(/\s+/g, " ").trim();

                    // --- 🧹 CLEANING LOGIC END 🧹 ---

                    allSchedule.push({
                        section: normalizedSection,
                        day,
                        venue,
                        time: finalTime, 
                        instructor: instructor, // Clean Name (e.g. "Jamil Usmani")
                        details: flatDetails,   // Full Info (e.g. "DE BSCE-2B Jamil Usmani")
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