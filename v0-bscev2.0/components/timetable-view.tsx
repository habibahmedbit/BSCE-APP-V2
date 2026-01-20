"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context" 
import { Clock, MapPin, User, CalendarDays } from "lucide-react"

// 🔧 UPDATE THIS TO YOUR LIVE URL
const BACKEND_URL = "https://bsce-app-v2-0-backend.onrender.com";

const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
const shortDays = ["Mon", "Tue", "Wed", "Thu", "Fri"]

export function TimetableView() {
  const { user } = useAuth()
  
  const [selectedDay, setSelectedDay] = useState<string>(() => {
    const today = new Date()
    const dayIndex = today.getDay() 
    if (dayIndex === 0 || dayIndex === 6) return "Monday"
    return days[dayIndex - 1] || "Monday"
  })

  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.section) {
        fetchClasses()
    }
  }, [selectedDay, user?.section])

  const fetchClasses = async () => {
    if (!user?.section) return;

    setLoading(true)
    try {
      const mySection = user.section;
      console.log(`📅 Fetching for: ${mySection}`);

      const res = await fetch(`${BACKEND_URL}/api/schedule?section=${mySection}`)
      const responseJson = await res.json()
      const allData = responseJson.data || [] 

      // Robust Day Filtering
      const filteredData = allData.filter((item: any) => 
        (item.day || "").trim().toUpperCase() === selectedDay.toUpperCase()
      )
      
      setClasses(filteredData)

    } catch (error) {
      console.error("Failed to fetch schedule:", error)
    } finally {
      setLoading(false)
    }
  }

  // 🔥 HELPER: Smart Time Formatter
  // If 'time' is missing, it stitches 'startTime' and 'endTime' together
  const getDisplayTime = (cls: any) => {
    if (cls.time) return cls.time;
    if (cls.startTime && cls.endTime) return `${cls.startTime} - ${cls.endTime}`;
    return "Time TBA";
  }

  return (
    <>
      <style>{hideScrollbarStyle}</style>

      <div className="w-full bg-slate-50 h-full overflow-y-auto no-scrollbar">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-slate-50 pb-2 pt-2">
           <div className="px-2 mb-2 text-xs font-bold text-violet-600 uppercase tracking-widest text-center">
             Schedule: {user?.section || "Loading..."}
           </div>

          <div className="flex gap-2 justify-between px-1"> 
            {days.map((day, index) => {
              const isSelected = selectedDay === day
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`flex flex-col items-center justify-center h-16 rounded-2xl transition-all duration-200 flex-1 min-w-0 ${
                    isSelected
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-200 scale-105"
                      : "bg-white text-slate-400 border border-slate-100 hover:border-violet-200"
                  }`}
                >
                  <span className="text-[10px] font-medium uppercase tracking-wider">{shortDays[index]}</span>
                  <span className={`text-lg font-bold leading-none mt-1 ${isSelected ? "text-white" : "text-slate-700"}`}>
                    {index + 1}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between mt-4 px-1">
            <h2 className="text-lg font-semibold text-slate-900">{selectedDay}</h2>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
              {classes.length} Classes
            </span>
          </div>
        </div>

        {/* Class List Area */}
        <div className="pt-2 pb-24 px-1"> 
          {loading ? (
            <div className="py-12 text-center text-slate-400">Loading schedule...</div>
          ) : classes.length > 0 ? (
            <div className="space-y-3">
              {classes.map((session) => (
                <div key={session._id} className="group bg-white rounded-xl p-3 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200 relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-violet-500" />
                  <div className="flex justify-between items-start pl-2">
                    <div className="space-y-1 w-full">
                      
                      {/* 🔥 FIX: Check 'venue' AND 'room' */}
                      <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-violet-50 text-violet-600 mb-1">
                        {session.venue || session.room || "Room TBA"}
                      </span>
                      
                      <h3 className="font-bold text-slate-900 text-sm leading-snug pr-4">
                        {session.details || session.subject || "No Title"}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-col gap-1 pl-2">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-violet-500" />
                      
                      {/* 🔥 FIX: Use the smart time helper */}
                      <span className="text-xs font-medium">
                        {getDisplayTime(session)}
                      </span>
                    </div>
                      <div className="flex items-center gap-2 text-slate-500">
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span className="text-xs font-medium">
                        {session.instructor || "Instructor TBA"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 bg-white rounded-2xl border border-dashed border-slate-200">
              <CalendarDays className="w-6 h-6 text-slate-300" />
              <div>
                <p className="text-slate-900 font-medium text-sm">No classes found</p>
                <p className="text-slate-400 text-xs mt-0.5">Relax! No classes for {selectedDay}.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}