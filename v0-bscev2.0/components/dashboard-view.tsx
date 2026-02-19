"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import { Bell, CheckSquare, Calendar, AlertCircle, Clock, MapPin, CheckCircle2, Circle, BookOpen } from "lucide-react"
import styles from "./DashboardView.module.css"

const BACKEND_URL = "https://bsce-app-v2-0-backend.onrender.com"; 

const parseTime = (timeStr: string) => {
  if (!timeStr) return { hours: 0, minutes: 0 };
  const cleanTime = timeStr.toString().split('-')[0].trim();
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
  const [exams, setExams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [nextClass, setNextClass] = useState<any>(null)
  const [timeLeft, setTimeLeft] = useState("")
  const timerCardRef = useRef<HTMLDivElement>(null);
  
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('studentCompletedTasks');
      if (savedTasks) {
        const parsedArray = JSON.parse(savedTasks);
        if (Array.isArray(parsedArray)) {
          setCompletedTasks(new Set(parsedArray));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) newSet.delete(taskId);
      else newSet.add(taskId);
      
      localStorage.setItem('studentCompletedTasks', JSON.stringify(Array.from(newSet)));
      
      return newSet;
    });
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      if (!user?.section) return;
      try {
        setLoading(true);
        const mySection = user.section;
        
        const [tRes, aRes, sRes, eRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/tasks?section=${mySection}`),
          fetch(`${BACKEND_URL}/api/announcements?section=${mySection}`),
          fetch(`${BACKEND_URL}/api/schedule?section=${mySection}`),
          fetch(`${BACKEND_URL}/api/exams?section=${mySection}`)
        ]);
        
        if (tRes.ok) setTasks(await tRes.json());
        if (aRes.ok) setAnnouncements(await aRes.json());
        
        if (eRes.ok) {
          const examsJson = await eRes.json();
          const examsArray = Array.isArray(examsJson) ? examsJson : (examsJson.data || []);
          setExams(examsArray);
        }
        
        if (sRes.ok) {
          const scheduleJson = await sRes.json();
          findNextClass(scheduleJson.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [user?.section]);

  useEffect(() => {
    if (!nextClass) return
    const updateTimer = () => {
      const now = new Date()
      const diff = nextClass.dateObj.getTime() - now.getTime()
      if (diff <= 0) setTimeLeft("Class Started!")
      else {
        const h = Math.floor(diff / (1000 * 60 * 60))
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const s = Math.floor((diff % (1000 * 60)) / 1000)
        setTimeLeft(`${h}h ${m}m ${s}s`)
      }
    }
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [nextClass]);

  useEffect(() => {
    const handleSpotlight = (event: MouseEvent) => {
      const cardElement = timerCardRef.current;
      if (!cardElement || !cardElement.contains(event.target as Node)) return;
      const rect = cardElement.getBoundingClientRect();
      cardElement.style.setProperty('--spotlight-x', `${event.clientX - rect.left}px`);
      cardElement.style.setProperty('--spotlight-y', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('mousemove', handleSpotlight);
    return () => { document.removeEventListener('mousemove', handleSpotlight); };
  }, [user]);

  const findNextClass = (schedule: any[]) => {
    if (!Array.isArray(schedule) || schedule.length === 0) {
      setNextClass(null); return;
    }
    const daysMap: { [key: string]: number } = {
      "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6,
      "SUNDAY": 0, "MONDAY": 1, "TUESDAY": 2, "WEDNESDAY": 3, "THURSDAY": 4, "FRIDAY": 5, "SATURDAY": 6
    }
    const now = new Date()
    const currentDayIndex = now.getDay()
    const upcoming = schedule.map((cls: any) => {
      const dayKey = cls.day ? cls.day.trim() : "";
      let classDayIndex = daysMap[dayKey];
      if (classDayIndex === undefined) {
        const capDay = dayKey.charAt(0).toUpperCase() + dayKey.slice(1).toLowerCase();
        classDayIndex = daysMap[capDay] ?? -1;
      }
      if (classDayIndex === -1) return null;
      let diffDays = classDayIndex - currentDayIndex;
      const { hours, minutes } = parseTime(cls.time || cls.startTime);
      const classDate = new Date();
      classDate.setHours(hours, minutes, 0, 0);
      if (diffDays < 0 || (diffDays === 0 && classDate < now)) diffDays += 7;
      classDate.setDate(now.getDate() + diffDays);
      return { ...cls, dateObj: classDate };
    }).filter(Boolean);
    upcoming.sort((a: any, b: any) => a.dateObj.getTime() - b.dateObj.getTime());
    setNextClass(upcoming.length > 0 ? upcoming[0] : null);
  }

  return (
    <div className={styles.container}>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Next Up</h2>
        </div>
        {loading ? (
          <div className={styles.emptyState}>Loading schedule...</div>
        ) : nextClass ? (
          <div className={styles.timerCard} ref={timerCardRef}>
            <div className={styles.blob1}></div><div className={styles.blob2}></div>
            <div className={styles.timerContent}>
              <div className={styles.timerHeader}>
                <div>
                  <span className={styles.dayTag}>{nextClass.day}</span>
                  <h3 className={styles.classTitle}>{nextClass.subject || nextClass.details}</h3>
                </div>
                <div className={styles.iconBox}><Clock className="w-4 h-4 text-white" /></div>
              </div>
              <div className={styles.divider}></div>
              <div className={styles.timerFooter} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '10px' }}>
                <div style={{ minWidth: '130px', flexShrink: 0 }}>
                  <p className={styles.timeLeftLabel}>Starts In</p>
                  <p className={styles.timeLeftValue} style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{timeLeft}</p>
                </div>
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', textAlign: 'right' }}>
                  <div className={styles.venueContainer} style={{ display: 'flex', alignItems: 'flex-start', gap: '4px', justifyContent: 'flex-end' }}>
                    <MapPin className="w-3 h-3" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>{nextClass.venue || nextClass.room || "Room TBD"}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '2px' }}>{nextClass.time || `${nextClass.startTime} - ${nextClass.endTime}`}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span style={{ fontSize: '2.5rem', marginBottom: '0.5rem', opacity: 0.8, filter: 'grayscale(100%)' }}>🎉</span>
            <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>You're completely free!</p>
          </div>
        )}
      </section>

      {exams.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle} style={{ color: '#991b1b' }}>Upcoming Exams</h2>
            <BookOpen className="w-5 h-5 text-red-500" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {exams.map((exam) => (
              <div key={exam._id} style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 'bold', color: '#7f1d1d', fontSize: '0.875rem' }}>{exam.title}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '6px', fontSize: '0.75rem', color: '#b91c1c', fontWeight: 500 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar className="w-3 h-3" /> {exam.date}
                  </span>
                  
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock className="w-3 h-3" /> 
                    {exam.time} {exam.endTime ? `- ${exam.endTime}` : ''}
                  </span>
                  
                </div>
              </div>
            ))}
          </div>
        </section>
      )}  

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Tasks</h2>
          <CheckSquare className="w-5 h-5 text-violet-400" />
        </div>
        {loading ? (
          <div className="text-center text-sm text-slate-400 py-4">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className={styles.emptyStateContainer}>
            <div className={styles.emptyIconCircle}>
              <CheckSquare className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className={styles.emptyTextMain}>No Pending Tasks</h3>
              <p className={styles.emptyTextSub}>Great job! Your to-do list is clear.</p>
            </div>
          </div>
        ) : (
          <div className={styles.taskList}>
            {tasks.map((task) => {
              const isDone = completedTasks.has(task._id);
              return (
                <div 
                  key={task._id} 
                  className={`${styles.taskItem} ${isDone ? 'opacity-60' : ''}`}
                  onClick={() => toggleTask(task._id)}
                >
                  <div style={{ marginTop: '2px' }}>
                    {isDone ? 
                      <CheckCircle2 className="w-5 h-5 text-green-500" /> : 
                      <Circle className="w-5 h-5 text-slate-300 hover:text-violet-400" />
                    }
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-main)', textDecoration: isDone ? 'line-through' : 'none' }}>
                        {task.title}
                      </h3>
                      <div className={`${styles.priorityDot} ${task.priority === 'high' ? styles['priority-high'] : task.priority === 'medium' ? styles['priority-medium'] : styles['priority-low']}`} />
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', textDecoration: isDone ? 'line-through' : 'none' }}>{task.details}</p>
                    {task.deadline && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '0.75rem', fontWeight: 500, color: isDone ? '#94a3b8' : '#ef4444' }}>
                        <Calendar className="w-3 h-3" />
                        {new Date(task.deadline).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Announcements</h2>
          <Bell className="w-5 h-5 text-violet-400" />
        </div>
        {loading ? (
          <div className="text-center text-sm text-slate-400 py-4">Loading...</div>
        ) : announcements.length === 0 ? (
          <div className={styles.emptyStateContainer}>
            <div className={styles.emptyIconCircle}>
              <Bell className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className={styles.emptyTextMain}>No Announcements</h3>
              <p className={styles.emptyTextSub}>You're all caught up for now.</p>
            </div>
          </div>
        ) : (
          <div className={styles.announcementList}>
            {announcements.map((ann) => (
              <div key={ann._id} className={styles.announcementItem}>
                <div className={`${styles.bar} ${ann.priority === 'high' ? styles['priority-high'] : ann.priority === 'medium' ? styles['priority-medium'] : styles['priority-low']}`} />
                <div style={{ paddingLeft: '0.75rem', width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <h3 style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-main)' }}>{ann.title}</h3>
                    {ann.priority === 'high' && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.5 }}>{ann.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}