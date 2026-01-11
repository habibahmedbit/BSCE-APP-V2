"use client"

import { useState, useEffect } from "react"
import { Bell, BellOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
// Import both functions
import { subscribeUserToPush, registerServiceWorker } from "@/lib/push-service"

export function NotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // 1. REGISTER SERVICE WORKER ON LOAD
    // This ensures the browser knows about sw.js before we try to subscribe
    registerServiceWorker().then(() => {
      console.log("✅ Service Worker active");
    });

    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const handleSubscribe = async () => {
    setLoading(true)
    console.log("👉 Button Clicked. Starting subscription..."); // Debug log

    try {
      // 2. Check if VAPID Key exists
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) {
        alert("❌ Error: VAPID Public Key is missing in .env.local");
        console.error("Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY");
        setLoading(false);
        return;
      }

      // 3. Ask Browser for Permission
      const result = await Notification.requestPermission()
      console.log("Permission result:", result); // Debug log
      setPermission(result)

      if (result === "granted") {
        console.log("Attempting to subscribe user...");
        await subscribeUserToPush()
        alert("✅ Notifications Enabled!")
      } else {
        alert("⚠️ Permission denied by user.")
      }
    } catch (error) {
      console.error("❌ Subscription failed:", error)
      alert("❌ Failed to enable notifications. Check Console for details.")
    } finally {
      setLoading(false)
    }
  }

  // ... (Rest of your render code is fine) ...
  if (typeof window !== "undefined" && !("Notification" in window)) {
     return null;
  }

  if (permission === "granted") {
    return (
      <Button variant="outline" className="text-green-600 gap-2 cursor-default bg-green-50 border-green-200">
        <Bell className="w-4 h-4" />
        Notifications Active
      </Button>
    )
  }

  return (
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
  )
}