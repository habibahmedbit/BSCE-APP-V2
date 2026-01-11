"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Calendar, Shield, Settings } from "lucide-react"
import { GcrView } from "@/components/gcr-view"

// --- COMPONENTS ---
import { BottomNav } from "@/components/bottom-nav"
import { SideNav } from "@/components/side-nav"
import { AnimatedHamburger } from "@/components/ui/animated-hamburger"
// 1. IMPORT THE BUTTON HERE
import { NotificationPermission } from "@/components/NotificationPermission" 

// --- VIEWS ---
import { DashboardView } from "@/components/dashboard-view"
import { TimetableView } from "@/components/timetable-view"
import { SettingsView } from "@/components/settings-view"
import { AdminView } from "@/components/admin-view"
import { CalculatorView } from "@/components/calculator-view"
import { FacultyView } from "@/components/faculty-view"

type ViewType = "dashboard" | "timetable" | "settings" | "admin" | "calculator" | "faculty" | "about" | "gcr"

export default function Home() {
  const [activeView, setActiveView] = useState<ViewType>("dashboard")
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) router.push("/login")
  }, [user, isLoading, router])

  if (isLoading) return <div className="flex h-screen w-full items-center justify-center bg-slate-50 text-violet-600 font-medium">Loading...</div>
  if (!user) return null

  // --- DYNAMIC HEADER CONTENT HELPER ---
  const getHeaderContent = () => {
    switch (activeView) {
      case "dashboard":
        return {
          title: `Hey, ${user.name?.split(" ")[0]}!`,
          subtitle: "Here's what's happening today",
          // 2. UPDATED THIS SECTION
          right: (
            <div className="flex items-center gap-2">
              {/* Notification Button sits here */}
              <NotificationPermission />
              
              {/* User Avatar */}
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-600 font-bold shadow-sm">
                {user.name?.[0]?.toUpperCase()}
              </div>
            </div>
          )
        }
      case "timetable":
        return {
          title: "Weekly Schedule",
          subtitle: "Your upcoming classes",
          right: <Calendar className="h-6 w-6 text-violet-600" />
        }
      case "admin":
        return {
          title: "Admin Panel",
          subtitle: "Manage announcements & users",
          right: <Shield className="h-7 w-7 text-amber-600" />
        }
      case "settings":
        return {
          title: "Settings",
          subtitle: "App preferences",
          right: <Settings className="h-6 w-6 text-slate-400" />
        }
      default:
        return {
          title: activeView.charAt(0).toUpperCase() + activeView.slice(1),
          subtitle: null,
          right: null
        }
    }
  }

  const header = getHeaderContent()

  return (
    <div className="relative min-h-screen w-full bg-slate-50">
      
      {/* --- 1. GLOBAL STICKY HEADER --- */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-slate-50/90 px-4 py-4 backdrop-blur-md transition-all">
        
        {/* LEFT: Hamburger + Text */}
        <div className="flex items-center gap-3">
          <AnimatedHamburger 
            isOpen={isSidebarOpen} 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          />
          
          <div className="flex flex-col animate-in fade-in slide-in-from-left-2 duration-300">
             <h1 className="text-xl font-bold text-slate-900 leading-tight">
               {header.title}
             </h1>
             {header.subtitle && (
               <p className="text-xs text-slate-500 font-medium">
                 {header.subtitle}
               </p>
             )}
          </div>
        </div>

        {/* RIGHT: Dynamic Icon (Now includes Notification Button) */}
        <div className="animate-in fade-in zoom-in duration-300">
           {header.right}
        </div>

      </header>

      {/* --- 2. SIDE NAVIGATION --- */}
      <SideNav 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onNavigate={(view) => setActiveView(view as ViewType)}
      />

      {/* --- 3. MAIN CONTENT --- */}
      <main className="w-full px-4 pb-28">
         {activeView === "dashboard" && <DashboardView />}
         {activeView === "timetable" && <TimetableView />}
         {activeView === "admin" && user.role === "admin" && <AdminView />}
         {activeView === "settings" && <SettingsView />}
         
         {activeView === "calculator" && <CalculatorView />}
         {activeView === "faculty" && <FacultyView />}
         {activeView === "gcr" && <GcrView />}
         {activeView === "about" && (
           <div className="flex h-[50vh] flex-col items-center justify-center text-slate-500 animate-in fade-in">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <span className="text-2xl font-bold">BS</span>
              </div>
              <p className="font-medium">BSCE Companion</p>
              <p className="text-sm">Version 1.0.0</p>
           </div>
         )}
      </main>

      {/* --- 4. BOTTOM NAV --- */}
      <div className="fixed bottom-0 left-0 z-40 w-full border-t border-slate-200 bg-white/95 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] backdrop-blur-md">
          <BottomNav activeView={activeView as any} onViewChange={setActiveView} isAdmin={user.role === "admin"} />
      </div>
      
    </div>
  )
}