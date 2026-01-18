"use client"

import { useEffect } from "react"
import { GraduationCap, Calculator, Info, Book, Gamepad2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

interface SideNavProps {
  isOpen: boolean
  onClose: () => void
  onNavigate: (view: string) => void
}

export function SideNav({ isOpen, onClose, onNavigate }: SideNavProps) {
  const { user } = useAuth()
  const router = useRouter() 

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden")
    } else {
      document.body.classList.remove("overflow-hidden")
    }
    return () => document.body.classList.remove("overflow-hidden")
  }, [isOpen])

  const handleNavigate = (view: string) => {
    onNavigate(view)
    onClose()
  }

  const handleGamesClick = () => {
    router.push("/games")
    onClose()
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 ease-in-out ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed top-0 left-0 z-[70] flex h-full w-[280px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-violet-600 p-6 text-white">
          <div className="relative z-10">
            <h2 className="text-xl font-bold">BSCE V2.0</h2>
            <p className="mt-1 truncate text-sm text-violet-200">{user?.email}</p>
          </div>
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-xl" />
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto py-4">
          <div className="mb-2 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Explore
          </div>
          
          <MenuItem 
            icon={<Book className="h-5 w-5 text-violet-500" />} 
            label="GCR Codes" 
            onClick={() => handleNavigate("gcr")} 
          />
          
          <MenuItem 
            icon={<Calculator className="h-5 w-5 text-violet-500" />} 
            label="GPA Calculator" 
            onClick={() => handleNavigate("calculator")} 
          />
          
          <MenuItem 
            icon={<GraduationCap className="h-5 w-5 text-violet-500" />} 
            label="Faculty Directory" 
            onClick={() => handleNavigate("faculty")} 
          />

          
          <MenuItem 
            icon={<Gamepad2 className="h-5 w-5 text-violet-500" />} 
            label="Brain Break" 
            onClick={handleGamesClick} 
          />
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50/50 p-6">
          <div className="flex items-center gap-2 mb-2">
             <div className="h-8 w-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                <Info className="h-4 w-4" />
             </div>
             <div>
                <p className="text-sm font-bold text-slate-900">About App</p>
                <p className="text-[10px] text-slate-500">For student ease & support</p>
             </div>
          </div>
          
          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            Designed & Developed by
          </p>
          <p className="font-semibold text-violet-600 text-sm flex items-center gap-1.5">
            Habib Ahmed
          </p>
          <p className="mt-1 text-[10px] text-slate-400">Version 2.0.0</p>
        </div>
      </div>
    </>
  )
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-4 px-6 py-4 text-left text-slate-700 transition-colors hover:bg-slate-50 hover:text-violet-600 focus:bg-slate-50 focus:outline-none"
    >
      <span className="text-slate-400 transition-colors group-hover:text-violet-600">{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  )
}