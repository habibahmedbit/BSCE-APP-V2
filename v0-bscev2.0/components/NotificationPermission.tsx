"use client"

import { useState, useEffect } from "react"
import { Bell, BellOff, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { subscribeUserToPush, registerServiceWorker } from "@/lib/push-service"

export function NotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [loading, setLoading] = useState(false)
  // New state to show errors silently on screen
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    registerServiceWorker().then(() => console.log("✅ Service Worker active"));

    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const handleSubscribe = async () => {
    setLoading(true)
    setErrorMsg(null) // Clear previous errors

    try {
      // 1. Validate VAPID Key
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) {
        throw new Error("VAPID Key missing. Check Vercel Environment Variables.");
      }

      // 2. Request Permission (The only unavoidable browser popup)
      const result = await Notification.requestPermission()
      setPermission(result)

      if (result === "granted") {
        await subscribeUserToPush()
        console.log("✅ Subscribed successfully")
      } else {
        // User clicked "Block" or closed the window
        console.log("⚠️ Permission denied")
      }

    } catch (error: any) {
      console.error("❌ Subscription failed:", error)
      // Show the error text below the button instead of an alert popup
      setErrorMsg(error.message || "Failed to enable notifications")
    } finally {
      setLoading(false)
    }
  }

  // Hide component if browser doesn't support notifications
  if (typeof window !== "undefined" && !("Notification" in window)) {
     return null;
  }

  // STATE: Subscribed (Green)
  if (permission === "granted") {
    return (
      <Button variant="outline" className="text-green-600 gap-2 cursor-default bg-green-50 border-green-200">
        <Bell className="w-4 h-4" />
        Notifications Active
      </Button>
    )
  }

  // STATE: Not Subscribed (Purple)
  return (
    <div className="flex flex-col items-center gap-2">
      <Button 
        onClick={handleSubscribe} 
        variant="default" 
        disabled={loading}
        className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <BellOff className="w-4 h-4" />
        )}
        Enable Notifications
      </Button>
      
      {/* Silent Error Message (Only shows if something breaks) */}
      {errorMsg && (
        <span className="text-[10px] text-red-500 flex items-center gap-1 bg-red-50 px-2 py-1 rounded">
          <AlertCircle className="w-3 h-3" /> {errorMsg}
        </span>
      )}
    </div>
  )
}