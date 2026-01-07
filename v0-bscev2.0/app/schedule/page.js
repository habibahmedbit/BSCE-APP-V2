"use client";

import { useState, useEffect } from "react";

export default function SchedulePage() {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

useEffect(() => {
  fetch("https://bsce-app-v2-0-backend.onrender.com/api/schedule")
    .then(res => res.json())
    .then(data => {
      console.log("Received schedule:", data); // Check here
      setSchedule(data);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setError("Could not load schedule.");
      setLoading(false);
    });
}, []);

  if (loading) return <div className="p-10 text-center text-xl">Loading Schedule...</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  // Group by day
  const groupedSchedule = schedule.reduce((acc, cls) => {
    if (!acc[cls.day]) acc[cls.day] = [];
    acc[cls.day].push(cls);
    return acc;
  }, {});

  const daysOrder = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

  // Clean subject from details
  const getSubject = (details) => {
    return details.replace("BSCE-1B", "").replace("BSEE-1C", "").trim() || "Class Session";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">BSCE-1B Schedule</h1>

        {daysOrder.map((day) => {
          const classes = groupedSchedule[day];
          if (!classes || classes.length === 0) return null;

          return (
            <div key={day} className="mb-8">
              <h2 className="text-xl font-bold text-blue-600 border-b-2 border-blue-200 mb-4 pb-2">{day}</h2>

              <div className="grid gap-4 md:grid-cols-1">
                {classes.map((item) => {
                  const times = item.time.split("-").map((t) => t.trim());
                  const startTime = times[0] || "";
                  const endTime = times[1] || "";

                  return (
                    <div
                      key={item._id}
                      className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500 hover:shadow-md transition-shadow flex justify-between items-center"
                    >
                      {/* Time Column */}
                      <div className="w-24 text-center border-r pr-4 mr-4">
                        <span className="block text-lg font-bold text-gray-700">{startTime}</span>
                        <span className="text-xs text-gray-500">{endTime ? `to ${endTime}` : ""}</span>
                      </div>

                      {/* Details Column */}
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800">{getSubject(item.details)}</h3>
                        <p className="text-gray-600 text-sm">👨‍🏫 {item.instructor}</p>
                      </div>

                      {/* Venue Badge */}
                      <div className="text-right">
                        <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                          📍 {item.venue}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
