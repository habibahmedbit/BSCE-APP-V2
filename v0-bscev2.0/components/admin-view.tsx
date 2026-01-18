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
  RefreshCw, CheckCircle2, AlertCircle, FileSpreadsheet, Loader2 
} from "lucide-react"

// --- CSS TO HIDE SCROLLBARS ---
const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`

export function AdminView() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<"tasks" | "announcements" | "timetable">("tasks")
  
  // Data Lists
  const [tasks, setTasks] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>([])

  // Form States
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDesc, setTaskDesc] = useState("")
  const [taskDate, setTaskDate] = useState("")
  const [taskPriority, setTaskPriority] = useState("medium")
  const [taskType, setTaskType] = useState("task")

  const [annTitle, setAnnTitle] = useState("")
  const [annMsg, setAnnMsg] = useState("")
  const [annPriority, setAnnPriority] = useState("medium")

  // Status States
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false) // <--- ADDED THIS
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // ⚠️ USE ENVIRONMENT VARIABLE
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  // Helper to clear status after 3 seconds
  const flashMessage = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text })
    setTimeout(() => setStatusMsg(null), 4000)
  }

  const fetchData = async () => {
    try {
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
    setIsLoading(true)
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "user-email": user?.email || "" },
        body: JSON.stringify({ 
          title: taskTitle, 
          details: taskDesc,
          deadline: taskDate ? new Date(taskDate).toISOString() : null,
          priority: taskPriority,
          type: taskType
        })
      })

      if (!res.ok) throw new Error("Server rejected the task")

      setTaskTitle(""); setTaskDesc(""); setTaskDate(""); 
      flashMessage("success", "Task added & notifications sent!")
      fetchData();
    } catch (error) {
      console.error(error)
      flashMessage("error", "Failed to add task. Check connection.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddAnnounce = async () => {
    if (!annTitle || !annMsg) return
    setIsLoading(true)

    try {
      const res = await fetch(`${BACKEND_URL}/api/announcements`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "user-email": user?.email || "" },
        body: JSON.stringify({ 
          title: annTitle, 
          message: annMsg,
          priority: annPriority
        })
      })

      if (!res.ok) throw new Error("Server rejected the announcement")

      setAnnTitle(""); setAnnMsg(""); 
      flashMessage("success", "Announcement posted & notifications sent!")
      fetchData();
    } catch (error) {
      console.error(error)
      flashMessage("error", "Failed to post announcement.")
    } finally {
      setIsLoading(false)
    }
  }

  // 👇 ADDED THIS FUNCTION FOR TIMETABLE SYNC
  const handleSyncTimetable = async () => {
    setIsSyncing(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/timetable/sync`, {
        method: "POST",
        headers: { "user-email": user?.email || "" }
      })

      if (!res.ok) throw new Error("Sync failed")

      flashMessage("success", "Timetable synced from Google Sheets!")
    } catch (error) {
      console.error(error)
      flashMessage("error", "Sync failed. Check backend connection.")
    } finally {
      setIsSyncing(false)
    }
  }

  const handleDelete = async (endpoint: string, id: string) => {
    if (endpoint === "tasks") {
        setTasks(prev => prev.filter(t => t._id !== id))
    } else {
        setAnnouncements(prev => prev.filter(a => a._id !== id))
    }
    try {
        await fetch(`${BACKEND_URL}/api/${endpoint}/${id}`, {
          method: "DELETE",
          headers: { "user-email": user?.email || "" }
        })
        flashMessage("success", "Deleted successfully")
    } catch (error) {
        console.error(error)
        flashMessage("error", "Could not delete")
        fetchData() 
    }
  }

  return (
    <>
      <style>{hideScrollbarStyle}</style>

      <div className="h-full overflow-y-auto no-scrollbar space-y-4 px-1 pb-20">
        
        {/* Status Banner */}
        {statusMsg && (
          <div className={`p-3 rounded-xl flex items-center gap-2 text-sm font-bold animate-in fade-in slide-in-from-top-2 ${
            statusMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
              {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
              {statusMsg.text}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          {["tasks", "announcements", "timetable"].map((tab) => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab as any)}
               className={`flex-1 capitalize py-2 rounded-lg text-xs font-bold transition-all ${
                 activeTab === tab ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
               }`}
             >
               {tab}
             </button>
          ))}
        </div>

        {/* --- TASKS TAB --- */}
        {activeTab === "tasks" && (
          <div className="space-y-4">
            <Card className="p-4 rounded-2xl border-violet-100 shadow-sm bg-white">
              <h3 className="text-sm font-bold text-violet-900 mb-3">Add New Task</h3>
              <div className="space-y-3">
                <Input placeholder="Task Title" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} className="h-9 text-sm" />
                <Input placeholder="Details" value={taskDesc} onChange={e => setTaskDesc(e.target.value)} className="h-9 text-sm" />
                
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

                <Button onClick={handleAddTask} disabled={isLoading} className="w-full bg-violet-600 hover:bg-violet-700 h-9 text-xs">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Plus className="w-3 h-3 mr-1" /> Add Task</>}
                </Button>
              </div>
            </Card>

             {/* Task List */}
            <div className="space-y-2">
              {tasks.map(t => (
                <div key={t._id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">{t.type}</Badge>
                      {t.priority === 'high' && <Badge className="bg-red-100 text-red-700 border-0 text-[10px] h-5 px-1.5">High</Badge>}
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

                <Button onClick={handleAddAnnounce} disabled={isLoading} className="w-full bg-violet-600 hover:bg-violet-700 h-9 text-xs">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Plus className="w-3 h-3 mr-1" /> Post</>}
                </Button>
              </div>
            </Card>

             {/* Announcements List */}
            <div className="space-y-2">
              {announcements.map(a => (
                <div key={a._id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Badge className="border-0 text-[10px] h-5 px-1.5 bg-slate-100 text-slate-700">{a.priority}</Badge>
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

        {/* --- 👇 THIS IS THE NEW TIMETABLE TAB --- */}
        {activeTab === "timetable" && (
          <div className="space-y-4">
             <Card className="p-4 rounded-2xl border-violet-100 shadow-sm bg-white">
              <h3 className="text-sm font-bold text-violet-900 mb-3">Timetable Synchronization</h3>
              
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex gap-3 mb-4">
                <div className="bg-white p-2 rounded-lg shadow-sm h-fit">
                   <FileSpreadsheet className="w-5 h-5 text-green-600" />
                </div>
                <div>
                   <h4 className="text-xs font-bold text-slate-800">Google Sheets Integration</h4>
                   <p className="text-[10px] text-slate-500 leading-tight mt-1">
                     The app pulls schedule data directly from the class master sheet.
                     Click below to fetch the latest changes.
                   </p>
                </div>
              </div>

              <Button 
                onClick={handleSyncTimetable} 
                disabled={isSyncing} 
                className="w-full bg-violet-600 hover:bg-violet-700 h-9 text-xs"
              >
                {isSyncing ? (
                  <><Loader2 className="w-3 h-3 mr-2 animate-spin" /> Syncing...</>
                ) : (
                  <><RefreshCw className="w-3 h-3 mr-2" /> Sync Timetable Now</>
                )}
              </Button>
            </Card>
          </div>
        )}

      </div>
    </>
  )
}