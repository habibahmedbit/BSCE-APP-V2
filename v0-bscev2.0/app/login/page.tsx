"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { InstallPrompt } from "@/components/install-prompt"
import { Share, PlusSquare, ArrowDown, ChevronDown, AlertCircle } from "lucide-react" 

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  // ✅ UPDATED: Default is now empty string to force selection
  const [section, setSection] = useState("") 
  
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [checking, setChecking] = useState(true)

  const { login } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
    setIsIOS(iOS)
    setIsStandalone(standalone)
    setChecking(false)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // ✅ VALIDATION: Ensure section is selected
    if (!section) {
      setError("Please select your section first.")
      return
    }

    
    setIsLoading(true)

    try {
      await login(email, password, name, section)
      router.push("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
      setIsLoading(false)
    }
  }

  if (checking) return null

  if (isIOS && !isStandalone) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-sm w-full space-y-8 animate-in slide-in-from-bottom-10 fade-in duration-700">
          <div className="space-y-2">
            <div className="w-16 h-16 bg-violet-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-violet-200">
               <ArrowDown className="w-8 h-8 text-white animate-bounce" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Install to Continue</h1>
            <p className="text-slate-500">To access the Student App, you must add it to your home screen.</p>
          </div>
          <Card className="p-6 text-left space-y-4 border-violet-100 shadow-md">
            <div className="flex items-center gap-4">
              <div className="bg-slate-100 p-2 rounded-lg"><Share className="w-6 h-6 text-blue-500" /></div>
              <div className="text-sm text-slate-600">1. Tap the <span className="font-bold text-slate-900">Share</span> button.</div>
            </div>
            <div className="w-full h-px bg-slate-100" />
            <div className="flex items-center gap-4">
              <div className="bg-slate-100 p-2 rounded-lg"><PlusSquare className="w-6 h-6 text-slate-700" /></div>
              <div className="text-sm text-slate-600">2. Select <span className="font-bold text-slate-900">Add to Home Screen</span>.</div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur-sm shadow-xl rounded-3xl border-0">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-violet-900 mb-2">Welcome</h1>
          <p className="text-sm text-violet-600">Enter your details to create your profile</p>
        </div>

        {/* Warning Banner */}
        <div className="mb-6 p-3 rounded-2xl bg-amber-50 border border-amber-100 flex gap-3 items-start">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-700 leading-tight">
            <strong>Warning:</strong> Your section selection is permanent. Ensure you select correctly to receive the right tasks and timetable.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="flex gap-3">
            <div className="flex-1">
              <label htmlFor="name" className="block text-xs font-bold text-violet-900 mb-1.5 ml-1">Full Name</label>
              <Input 
                id="name" 
                type="text" 
                placeholder="e.g. John" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required
                className="rounded-2xl border-violet-100 py-6 focus:ring-violet-500" 
              />
            </div>

            <div className="w-1/3 min-w-[115px]">
              <label htmlFor="section" className="block text-xs font-bold text-violet-900 mb-1.5 ml-1">Section</label>
              <div className="relative">
                <select
                    id="section"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    required
                    className="w-full appearance-none rounded-2xl border border-violet-100 bg-white py-[14px] px-3 text-sm text-slate-700 focus:border-violet-600 focus:outline-none focus:ring-1 focus:ring-violet-600"
                >
                    <option value="" disabled>Section</option>
                    <option value="BSCE-2A">BSCE-2A</option>
                    <option value="BSCE-2B">BSCE-2B</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-bold text-violet-900 mb-1.5 ml-1">NU Email Address</label>
            <Input id="email" type="email" placeholder="k123456@nu.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-2xl border-violet-100 py-6" />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold text-violet-900 mb-1.5 ml-1">Password</label>
            <Input id="password" type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-2xl border-violet-100 py-6" />
          </div>

          {error && <div className="bg-red-50 text-red-600 text-[12px] p-3 rounded-xl border border-red-100 text-center animate-shake">{error}</div>}

          <Button type="submit" disabled={isLoading} className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl py-6 text-base font-bold shadow-lg shadow-violet-200 mt-2 transition-all active:scale-95">
            {isLoading ? "Setting up account..." : "Start Using App"}
          </Button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 flex items-center gap-4">
          <p className="text-[11px] text-slate-400 text-center leading-relaxed flex-1">
            Section change requires admin verification. Please verify your details before proceeding.
          </p>
          <div className="shrink-0">
             {!isIOS && <InstallPrompt />}
          </div>
        </div>
      </Card>
    </div>
  )
}