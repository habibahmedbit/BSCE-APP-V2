"use client"

import { LayoutDashboard, Calendar, Settings, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface BottomNavProps {
  activeView: string
  onViewChange: (view: any) => void
  isAdmin?: boolean
}

export function BottomNav({ activeView, onViewChange, isAdmin }: BottomNavProps) {
  const navItems = [
    { id: "dashboard", label: "Home", icon: LayoutDashboard },
    { id: "timetable", label: "Schedule", icon: Calendar },
    ...(isAdmin ? [{ id: "admin", label: "Admin", icon: ShieldCheck }] : []),
    { id: "settings", label: "Settings", icon: Settings },
  ]

  return (
    
    <div className="w-full flex-none bg-white border-t border-slate-200 pb-safe z-50 shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200",
                isActive ? "text-violet-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Icon className={cn("w-6 h-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium tracking-wide">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}