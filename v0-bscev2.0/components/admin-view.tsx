"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, Trash2, CheckSquare, Bell, Calendar, 
  RefreshCw, CheckCircle2, AlertCircle, FileSpreadsheet 
} from "lucide-react"

// --- CSS TO HIDE SCROLLBARS ---
const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }
`

export function AdminView() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<"tasks" | "announcements" | "timetable">("tasks")
  
  // Data Lists
  const [tasks, setTasks] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>([])

  // Task Form State
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDesc, setTaskDesc] = useState("")
  const [taskDate, setTaskDate] = useState("")
  const [taskPriority, setTaskPriority] = useState("medium")
  const [taskType, setTaskType] = useState("task")

  // Announcement Form State
  const [annTitle, setAnnTitle] = useState("")
  const [annMsg, setAnnMsg] = useState("")
  const [annPriority, setAnnPriority] = useState("medium")

  // Sync Button State
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null)

  // ⚠️ USE LOCALHOST FOR TESTING (Change to your Render URL only when deploying)
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  // Fetch Data on Load
  const fetchData = async () => {
    try {
      // Note: We use the new endpoints here too
      const tRes = await fetch(`${BACKEND_URL}/api/tasks`)
      const aRes = await fetch(`${BACKEND_URL}/api/announcements`)
      if (tRes.ok) setTasks(await tRes.json())
      if (aRes.ok) setAnnouncements(await aRes.json())
    } catch (e) { console.error(e) }
  }

  useEffect(() => { fetchData() }, [])

  // --- HANDLERS ---
  const handleAddTask = async () => {
    if (!taskTitle) return
    
    // ⚠️ FIXED: Pointing to /api/tasks (Notification Enabled Route)
    await fetch(`${BACKEND_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "user-email": user?.email || "" },
      body: JSON.stringify({ 
        title: taskTitle, 
        details: taskDesc,
        // ⚠️ FIXED: Ensure Date is sent as ISO string for the scheduler
        deadline: taskDate ? new Date(taskDate).toISOString() : null,
        priority: taskPriority,
        type: taskType
      })
    })
    setTaskTitle(""); setTaskDesc(""); setTaskDate(""); setTaskPriority("medium"); setTaskType("task");
    alert("✅ Task Added & Notification Sent!");
    fetchData();
  }

  const handleAddAnnounce = async () => {
    if (!annTitle || !annMsg) return

    // ⚠️ FIXED: Pointing to /api/announcements (Notification Enabled Route)
    await fetch(`${BACKEND_URL}/api/announcements`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "user-email": user?.email || "" },
      body: JSON.stringify({ 
        title: annTitle, 
        message: annMsg,
        priority: annPriority
      })
    })
    setAnnTitle(""); setAnnMsg(""); setAnnPriority("medium");
    alert("✅ Announcement Posted & Notification Sent!");
    fetchData();
  }

  const handleDelete = async (endpoint: string, id: string) => {
    // Note: Delete might still be on the old admin route? 
    // If you didn't move delete logic to the new routes, keep /api/admin/ here.
    // Assuming you moved everything to the new files:
    await fetch(`${BACKEND_URL}/api/${endpoint}/${id}`, {
      method: "DELETE",
      headers: { "user-email": user?.email || "" }
    })
    fetchData()
  }

  // --- SYNC HANDLER ---
  const handleSync = async () => {
    setIsSyncing(true);
    setSyncStatus(null); 

    try {
      console.log(`Attempting to sync with: ${BACKEND_URL}/api/schedule/sync`);

      const res = await fetch(`${BACKEND_URL}/api/schedule/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      setSyncStatus({ type: 'success', msg: 'Timetable updated successfully!' });
      setTimeout(() => window.location.reload(), 2000);

    } catch (error) {
      console.error("Sync Error:", error);
      setSyncStatus({ type: 'error', msg: 'Connection failed. Is backend running?' });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <>
      <style>{hideScrollbarStyle}</style>

      <div className="h-full overflow-y-auto no-scrollbar space-y-4 px-1 pb-20">
        
        {/* Tabs Navigation */}
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          <button onClick={() => setActiveTab("tasks")} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "tasks" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"}`}>
            <CheckSquare className="w-4 h-4" /> Tasks
          </button>
          <button onClick={() => setActiveTab("announcements")} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "announcements" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"}`}>
            <Bell className="w-4 h-4" /> Alerts
          </button>
          <button onClick={() => setActiveTab("timetable")} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === "timetable" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"}`}>
            <FileSpreadsheet className="w-4 h-4" /> Timetable
          </button>
        </div>

        {/* --- TASKS TAB --- */}
        {activeTab === "tasks" && (
          <div className="space-y-4">
            <Card className="p-4 rounded-2xl border-violet-100 shadow-sm bg-white">
              <h3 className="text-sm font-bold text-violet-900 mb-3">Add New Task</h3>
              <div className="space-y-3">
                <Input placeholder="Task Title" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} className="h-9 text-sm" />
                <Input placeholder="Details (Optional)" value={taskDesc} onChange={e => setTaskDesc(e.target.value)} className="h-9 text-sm" />
                
                <div className="flex gap-2">
                  <Input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)} className="h-9 text-sm w-1/2" />
                  <select value={taskType} onChange={e => setTaskType(e.target.value)} className="w-1/2 h-9 text-sm rounded-md border border-input bg-background px-3">
                    <option value="task">Task</option>
                    <option value="assignment">Assignment</option>
                    <option value="quiz">Quiz</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-1">
                  {["low", "medium", "high"].map(p => (
                    <button key={p} onClick={() => setTaskPriority(p)} className={`flex-1 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${taskPriority === p ? p === 'high' ? 'bg-red-50 border-red-200 text-red-600' : p === 'medium' ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-100 text-slate-400'}`}>
                      {p}
                    </button>
                  ))}
                </div>

                <Button onClick={handleAddTask} className="w-full bg-violet-600 hover:bg-violet-700 h-9 text-xs">
                  <Plus className="w-3 h-3 mr-1" /> Add Task
                </Button>
              </div>
            </Card>

            <div className="space-y-2">
              {tasks.map(t => (
                <div key={t._id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 ${t.type === 'quiz' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>{t.type}</Badge>
                      {t.priority === 'high' && <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0 text-[10px] h-5 px-1.5">High</Badge>}
                    </div>
                    <div className="font-bold text-slate-800 text-sm">{t.title}</div>
                    {t.deadline && <div className="text-xs text-slate-400 mt-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(t.deadline).toLocaleDateString()}</div>}
                  </div>
                  <button onClick={() => handleDelete("tasks", t._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- ANNOUNCEMENTS TAB --- */}
        {activeTab === "announcements" && (
          <div className="space-y-4">
             <Card className="p-4 rounded-2xl border-violet-100 shadow-sm bg-white">
              <h3 className="text-sm font-bold text-violet-900 mb-3">Post Announcement</h3>
              <div className="space-y-3">
                <Input placeholder="Title" value={annTitle} onChange={e => setAnnTitle(e.target.value)} className="h-9 text-sm" />
                <Textarea placeholder="Message..." value={annMsg} onChange={e => setAnnMsg(e.target.value)} className="min-h-[60px] text-sm" />
                
                <div className="flex gap-2 pt-1">
                  {["low", "medium", "high"].map(p => (
                    <button key={p} onClick={() => setAnnPriority(p)} className={`flex-1 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${annPriority === p ? p === 'high' ? 'bg-red-50 border-red-200 text-red-600' : p === 'medium' ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-100 text-slate-400'}`}>
                      {p}
                    </button>
                  ))}
                </div>

                <Button onClick={handleAddAnnounce} className="w-full bg-violet-600 hover:bg-violet-700 h-9 text-xs">
                  <Plus className="w-3 h-3 mr-1" /> Post
                </Button>
              </div>
            </Card>

            <div className="space-y-2">
              {announcements.map(a => (
                <div key={a._id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Badge className={`border-0 text-[10px] h-5 px-1.5 ${a.priority === 'high' ? 'bg-red-100 text-red-700' : a.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                          {a.priority}
                        </Badge>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">{a.title}</div>
                    <div className="text-xs text-slate-500 mt-1 line-clamp-2">{a.message}</div>
                  </div>
                  <button onClick={() => handleDelete("announcements", a._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TIMETABLE SYNC TAB --- */}
        {activeTab === "timetable" && (
           <div className="space-y-4">
              <Card className="p-6 rounded-2xl border-violet-100 shadow-sm bg-white">
                <div className="flex flex-col gap-4 text-center">
                  <div className="bg-green-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-green-600">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Sync from Google Sheets</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Pull the latest schedule from the official BSCE-1B spreadsheet.
                    </p>
                  </div>

                  <Button onClick={handleSync} disabled={isSyncing} className="w-full bg-green-600 hover:bg-green-700 text-white">
                    {isSyncing ? (
                      <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Syncing...</>
                    ) : (
                      "Update Timetable Now"
                    )}
                  </Button>

                  {syncStatus && (
                    <div className={`p-3 rounded-lg flex items-center gap-2 text-xs font-medium ${syncStatus.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                      {syncStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                      {syncStatus.msg}
                    </div>
                  )}
                </div>
              </Card>
           </div>
        )}

      </div>
    </>
  )
}