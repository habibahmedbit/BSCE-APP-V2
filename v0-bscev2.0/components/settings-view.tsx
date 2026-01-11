"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User, LogOut, BellRing, RefreshCw, AlertCircle, Loader2, Bell } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { Badge } from "@/components/ui/badge"
import { registerServiceWorker, subscribeUserToPush } from "@/lib/push-service"

const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`

export function SettingsView() {
  const { user, logout } = useAuth()
  const [isSubscribed, setIsSubscribed] = useState(false) // 🟢 New State: Tracks REAL connection
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [showBlockHelp, setShowBlockHelp] = useState(false)

  // 1. Check for BOTH Permission AND Actual Subscription on load
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission)
      checkSubscriptionStatus()
    }
  }, [])

  const checkSubscriptionStatus = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        setIsSubscribed(false);
        return;
      }
      const subscription = await registration.pushManager.getSubscription();
      // Only true if we actually have a subscription object
      setIsSubscribed(!!subscription);
    } catch (error) {
      console.error("Error checking subscription:", error);
      setIsSubscribed(false);
    }
  }

  const handleEnableNotifications = async () => {
    if (Notification.permission === 'denied') {
      setShowBlockHelp(true)
      return
    }

    setLoading(true)
    setErrorMsg(null)

    try {
      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
        throw new Error("System Error: VAPID Public Key is missing.")
      }

      await registerServiceWorker()
      
      const result = await Notification.requestPermission()
      setPermission(result)

      if (result === 'granted') {
        await subscribeUserToPush()
        setIsSubscribed(true) // ✅ Manually set true on success
      } else if (result === 'denied') {
        setShowBlockHelp(true)
      }
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.message || "Connection failed. Please try again.")
      setIsSubscribed(false)
    } finally {
      setLoading(false)
    }
  }

  const handleHardReset = async () => {
    if (!confirm("This will fully reset your notification settings and reload the app. Continue?")) return
    
    setLoading(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) await sub.unsubscribe()

      const registrations = await navigator.serviceWorker.getRegistrations()
      for (const registration of registrations) {
        await registration.unregister()
      }

      alert("Reset Complete. Reloading...")
      window.location.reload() 
    } catch (e) {
      alert("Could not reset automatically. Please clear site data manually.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{hideScrollbarStyle}</style>

      <div className="h-full overflow-y-auto p-4 no-scrollbar pb-20 flex flex-col items-center">
        
        <div className="w-full max-w-md space-y-6">
          
          <Card className="p-5 rounded-3xl border-violet-100 shadow-sm bg-gradient-to-br from-violet-50 to-white text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-400 to-purple-400"></div>
            
            <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
               <User className="w-10 h-10 text-violet-600" />
            </div>

            <h3 className="text-xl font-bold text-violet-900">{user?.name}</h3>
            <p className="text-sm text-violet-600 mb-3">{user?.email}</p>
            
            {user?.role === "admin" && (
              <Badge className="bg-amber-100 text-amber-700 text-xs border-0 px-3 py-1 rounded-full mx-auto">
                Administrator
              </Badge>
            )}
          </Card>

          <Card className="p-6 rounded-3xl border-violet-100 shadow-sm text-center">
            
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${isSubscribed ? 'bg-green-100' : 'bg-purple-100'}`}>
              <Bell className={`w-7 h-7 ${isSubscribed ? 'text-green-600' : 'text-purple-600'}`} />
            </div>

            <h3 className="text-lg font-bold text-violet-900 mb-2">Push Notifications</h3>
            <p className="text-slate-500 mb-6 text-sm px-4">
              {isSubscribed 
                ? "You are all set! You will receive updates for new tasks and announcements."
                : "Enable notifications to stay updated with new tasks and announcements."}
            </p>

            {/* 🟢 LOGIC CHANGE: Only show "Active" if ACTUALLY subscribed */}
            {isSubscribed ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-center gap-2 mb-6">
                  <BellRing className="w-5 h-5 text-green-600" />
                  <span className="text-green-700 font-medium">Active</span>
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                <Button
                  onClick={handleEnableNotifications}
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-base py-6 shadow-violet-200 shadow-xl transition-transform active:scale-95"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Enable Notifications"}
                </Button>
                
                {errorMsg && (
                   <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">{errorMsg}</p>
                )}
              </div>
            )}

            {showBlockHelp && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 text-left mb-6">
                <p className="font-bold flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4" /> Permission Blocked
                </p>
                <p className="mb-2">Your browser is blocking notifications.</p>
                <ol className="list-decimal ml-4 space-y-1 opacity-90">
                  <li>Tap the 🔒 <b>Lock Icon</b> in the address bar.</li>
                  <li>Tap <b>Permissions</b>.</li>
                  <li>Click <b>Reset permissions</b>.</li>
                </ol>
              </div>
            )}

            <div className="pt-6 border-t border-slate-100">
               <Button 
                  onClick={handleHardReset}
                  disabled={loading}
                  variant="ghost"
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 text-xs h-auto py-2 px-4 rounded-full transition-colors"
               >
                  <RefreshCw className="w-3 h-3 mr-2" />
                  Troubleshoot: Reset Settings
               </Button>
            </div>
          </Card>

          <Button
            onClick={logout}
            variant="outline"
            className="w-full py-6 rounded-2xl text-lg text-red-500 border-red-100 hover:bg-red-50 hover:border-red-200 bg-white"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>

        </div>
      </div>
    </>
  )
}