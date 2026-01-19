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