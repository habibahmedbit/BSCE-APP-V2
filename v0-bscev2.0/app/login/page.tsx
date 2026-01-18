"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { InstallPrompt } from "@/components/install-prompt"
import { Share, PlusSquare, ArrowDown } from "lucide-react" // Icons for the guide

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  // 📱 Gatekeeper State
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [checking, setChecking] = useState(true)

  const { login } = useAuth()
  const router = useRouter()

  // 1. Check if we are on iPhone and if the app is installed
  useEffect(() => {
    // Check if device is iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    
    // Check if app is running in "App Mode" (Standalone)
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone

    setIsIOS(iOS)
    setIsStandalone(standalone)
    setChecking(false)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      await login(email, password, name)
      router.push("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
      setIsLoading(false)
    }
  }

  // Prevent flicker while checking device type
  if (checking) return null

  // 🛑 IOS GATEKEEPER: If iPhone + Browser -> Show "Install Guide" ONLY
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
              <div className="bg-slate-100 p-2 rounded-lg">
                <Share className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-sm text-slate-600">
                1. Tap the <span className="font-bold text-slate-900">Share</span> button in the toolbar below.
              </div>
            </div>
            <div className="w-full h-px bg-slate-100" />
            <div className="flex items-center gap-4">
              <div className="bg-slate-100 p-2 rounded-lg">
                <PlusSquare className="w-6 h-6 text-slate-700" />
              </div>
              <div className="text-sm text-slate-600">
                2. Select <span className="font-bold text-slate-900">Add to Home Screen</span> from the menu.
              </div>
            </div>
          </Card>

          <p className="text-xs text-slate-400">
            Once added, close Safari and open the app from your home screen to log in.
          </p>
        </div>
      </div>
    )
  }

  // ✅ NORMAL LOGIN: For Android, Desktop, or Installed iOS
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur-sm shadow-xl rounded-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-violet-900 mb-2">Welcome</h1>
          <p className="text-sm text-violet-600">Enter your details to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-violet-900 mb-1.5">Full Name (Optional)</label>
            <Input id="name" type="text" placeholder="e.g. John" value={name} onChange={(e) => setName(e.target.value)} className="rounded-2xl border-violet-200 py-6" />
            <p className="text-[10px] text-slate-400 mt-1 ml-1">Only needed if this is your first time logging in.</p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-violet-900 mb-1.5">NU Email Address</label>
            <Input id="email" type="email" placeholder="k123456@nu.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-2xl border-violet-200 py-6" />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-violet-900 mb-1.5">Password</label>
            <Input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-2xl border-violet-200 py-6" />
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm p-4 rounded-2xl border border-red-200 text-center">{error}</div>}

          <Button type="submit" disabled={isLoading} className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl py-6 text-base font-bold shadow-lg shadow-violet-200 mt-2">
            {isLoading ? "Signing in..." : "Start Using App"}
          </Button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 flex items-center gap-4">
          <p className="text-xs text-slate-400 text-center leading-relaxed flex-1">
            First time here? Just enter your details above and we'll create your account automatically.
          </p>
          <div className="shrink-0">
             {/* Only show button if NOT on iOS (since iOS uses the gatekeeper screen) */}
             {!isIOS && <InstallPrompt />}
          </div>
        </div>
      </Card>
    </div>
  )
}