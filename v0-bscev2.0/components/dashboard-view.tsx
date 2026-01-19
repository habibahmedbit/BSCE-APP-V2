"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import { Bell, CheckSquare, Calendar, AlertCircle, Clock, MapPin } from "lucide-react"
import styles from "./DashboardView.module.css"

// 🔧 CHANGE THIS URL TO TEST LOCALLY vs PRODUCTION
// const BACKEND_URL = "http://localhost:5000";  // LOCAL
const BACKEND_URL = "https://bsce-app-v2-0-backend.onrender.com";  // PRODUCTION

// --- HELPER: TIME PARSER ---
const parseTime = (timeStr: string) => {
  if (!timeStr) return { hours: 0, minutes: 0 };

  // Handle "10:30 - 12:30" format -> takes "10:30"
  const cleanTime = timeStr.toString().split('-')[0].trim();

  // Handle "10:30 AM" format
  const [timePart, modifier] = cleanTime.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);

  if (modifier) {
    if (modifier.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (modifier.toUpperCase() === 'AM' && hours === 12) hours = 0;
  } else {

    if (hours >= 1 && hours <= 6) hours += 12;
  }
  return { hours: isNaN(hours) ? 0 : hours, minutes: isNaN(minutes) ? 0 : minutes };
};

export function DashboardView() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [nextClass, setNextClass] = useState<any>(null)
  const [timeLeft, setTimeLeft] = useState("")
  const timerCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      if (!user?.section) {
        console.log("Waiting for user section...");
        return;
      }

      try {
        setLoading(true);
        const mySection = user.section;
        console.log("Fetching Dashboard for Section:", mySection);

        const [tRes, aRes, sRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/tasks?section=${mySection}`),
          fetch(`${BACKEND_URL}/api/announcements?section=${mySection}`),
          fetch(`${BACKEND_URL}/api/schedule?section=${mySection}`)
        ]);

        if (tRes.ok) {
          const tasksData = await tRes.json();
          console.log("🔍 TASKS RECEIVED:", tasksData);
          console.log("🔍 Expected section:", mySection);
          // Log each task's section to see if filtering is working
          tasksData.forEach((t: any) => console.log(`  - Task "${t.title}" has section: ${t.section}`));
          setTasks(tasksData);
        }
        if (aRes.ok) setAnnouncements(await aRes.json());

        if (sRes.ok) {
          const scheduleJson = await sRes.json();
          const scheduleList = scheduleJson.data || [];
          findNextClass(scheduleList);
        }

      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();


  }, [user?.section]);

  // --- TIMER LOGIC (Updates every second) ---
  useEffect(() => {
    if (!nextClass) return

    const updateTimer = () => {
      const now = new Date()
      const diff = nextClass.dateObj.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft("Class Started!")
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60))
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const s = Math.floor((diff % (1000 * 60)) / 1000)
        setTimeLeft(`${h}h ${m}m ${s}s`)
      }
    }

    updateTimer() // Run once immediately
    const timer = setInterval(updateTimer, 1000)

    return () => clearInterval(timer)
  }, [nextClass])

  // --- SPOTLIGHT EFFECT ---
  useEffect(() => {
    const handleSpotlight = (event: MouseEvent) => {
      const cardElement = timerCardRef.current;
      if (!cardElement || !cardElement.contains(event.target as Node)) return;
      const rect = cardElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      cardElement.style.setProperty('--spotlight-x', `${x}px`);
      cardElement.style.setProperty('--spotlight-y', `${y}px`);
    };
    document.addEventListener('mousemove', handleSpotlight);
    return () => { document.removeEventListener('mousemove', handleSpotlight); };
  }, [user]);

  // --- FIND NEXT CLASS ALGORITHM ---
  const findNextClass = (schedule: any[]) => {
    // Safety check: ensure schedule is actually an array
    if (!Array.isArray(schedule) || schedule.length === 0) {
      setNextClass(null)
      return
    }

    const daysMap: { [key: string]: number } = {
      "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6,
      "SUNDAY": 0, "MONDAY": 1, "TUESDAY": 2, "WEDNESDAY": 3, "THURSDAY": 4, "FRIDAY": 5, "SATURDAY": 6
    }

    const now = new Date()
    const currentDayIndex = now.getDay()

    const upcoming = schedule.map((cls: any) => {
      const dayKey = cls.day ? cls.day.trim() : "";

      // Normalize Day String
      let classDayIndex = daysMap[dayKey];
      if (classDayIndex === undefined) {
        const capDay = dayKey.charAt(0).toUpperCase() + dayKey.slice(1).toLowerCase();
        classDayIndex = daysMap[capDay] ?? -1;
      }
      if (classDayIndex === -1) return null;

      // Calculate Date Difference
      let diffDays = classDayIndex - currentDayIndex

      // Parse Time
      const { hours, minutes } = parseTime(cls.time || cls.startTime) // Handle both field names

      const classDate = new Date()
      classDate.setHours(hours, minutes, 0, 0)

      // Logic to find if class is today, later in the week, or next week
      if (diffDays < 0) {
        // Day has passed this week (e.g. today is Wed, class was Mon) -> Next Week
        diffDays += 7
      } else if (diffDays === 0 && classDate < now) {
        // Today, but time has passed -> Next Week
        diffDays += 7
      }

      classDate.setDate(now.getDate() + diffDays)

      return { ...cls, dateObj: classDate }
    }).filter(Boolean)

    // Sort by nearest date
    upcoming.sort((a: any, b: any) => a.dateObj.getTime() - b.dateObj.getTime())

    if (upcoming.length > 0) {
      setNextClass(upcoming[0])
    } else {
      setNextClass(null)
    }
  }

  return (
    <div className={styles.container}>
      {/* --- NEXT UP SECTION --- */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Next Up</h2>
        </div>

        {loading ? (
          <div className={styles.emptyState}>Loading schedule...</div>
        ) : nextClass ? (
          <div className={styles.timerCard} ref={timerCardRef}>
            <div className={styles.blob1}></div>
            <div className={styles.blob2}></div>

            <div className={styles.timerContent}>
              <div className={styles.timerHeader}>
                <div>
                  <span className={styles.dayTag}>{nextClass.day}</span>
                  {/* Show Subject or fallback to Details */}
                  <h3 className={styles.classTitle}>{nextClass.subject || nextClass.details}</h3>
                </div>
                <div className={styles.iconBox}>
                  <Clock className="w-4 h-4 text-white" />
                </div>
              </div>

              <div className={styles.divider}></div>

              <div className={styles.timerFooter} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: '10px'
              }}>

                {/* LEFT: TIMER */}
                <div style={{ minWidth: '130px', flexShrink: 0 }}>
                  <p className={styles.timeLeftLabel}>Starts In</p>
                  <p className={styles.timeLeftValue} style={{
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap'
                  }}>
                    {timeLeft}
                  </p>
                </div>

                {/* RIGHT: LOCATION */}
                <div style={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  textAlign: 'right'
                }}>
                  <div className={styles.venueContainer} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '4px',
                    justifyContent: 'flex-end'
                  }}>
                    <MapPin className="w-3 h-3" style={{
                      flexShrink: 0,
                      marginTop: '3px'
                    }} />
                    <span>{nextClass.venue || nextClass.room || "Room TBD"}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '2px' }}>
                    {nextClass.time || `${nextClass.startTime} - ${nextClass.endTime}`}
                  </p>
                </div>

              </div>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span style={{ fontSize: '2.5rem', marginBottom: '0.5rem', opacity: 0.8, filter: 'grayscale(100%)' }}>🎉</span>
            <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>You're completely free!</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No upcoming classes found.</p>
          </div>
        )}
      </section>

      {/* --- TASKS SECTION --- */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Tasks</h2>
          <CheckSquare className="w-5 h-5 text-violet-400" />
        </div>

        {loading ? (
          <div className="text-center text-sm text-slate-400 py-4">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className={styles.emptyState}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No pending tasks</p>
          </div>
        ) : (
          <div className={styles.taskList}>
            {tasks.map((task) => (
              <div key={task._id} className={styles.taskItem}>
                <div className={`${styles.priorityDot} ${task.priority === 'high' ? styles['priority-high'] :
                  task.priority === 'medium' ? styles['priority-medium'] :
                    styles['priority-low']
                  }`} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <h3 style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-main)' }}>{task.title}</h3>
                    {task.type === 'quiz' && (
                      <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#dc2626', background: '#fef2f2', padding: '2px 6px', borderRadius: '4px' }}>
                        QUIZ
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{task.details}</p>
                  {task.deadline && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '0.75rem', fontWeight: 500, color: '#ef4444' }}>
                      <Calendar className="w-3 h-3" />
                      {new Date(task.deadline).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* --- ANNOUNCEMENTS SECTION --- */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Announcements</h2>
          <Bell className="w-5 h-5 text-violet-400" />
        </div>

        {loading ? (
          <div className="text-center text-sm text-slate-400 py-4">Loading...</div>
        ) : announcements.length === 0 ? (
          <div className={styles.emptyState}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No announcements</p>
          </div>
        ) : (
          <div>
            {announcements.map((ann) => (
              <div key={ann._id} className={styles.announcementCard}>
                <div className={`${styles.bar} ${ann.priority === 'high' ? styles['priority-high'] :
                  ann.priority === 'medium' ? styles['priority-medium'] :
                    styles['priority-low']
                  }`} />
                <div style={{ paddingLeft: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <h3 style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-main)' }}>{ann.title}</h3>
                    {ann.priority === 'high' && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.5 }}>{ann.message}</p>
                  <p style={{ fontSize: '10px', color: '#cbd5e1', marginTop: '8px', textAlign: 'right' }}>
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}