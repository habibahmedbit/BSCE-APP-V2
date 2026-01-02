"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Settings, User, Bell, LogOut, BellRing } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { Badge } from "@/components/ui/badge"
import { registerServiceWorker, subscribeToPushNotifications, sendNotificationToServer } from "@/lib/notification-utils"

// --- CSS TO HIDE SCROLLBARS ---
const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }
`

export function SettingsView() {
  const { user, logout } = useAuth()
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [isEnabling, setIsEnabling] = useState(false)

  useEffect(() => {
    checkNotificationStatus()
  }, [])

  const checkNotificationStatus = async () => {
    if (!("Notification" in window)) {
      return
    }
    setNotificationsEnabled(Notification.permission === "granted")
  }

  const handleEnableNotifications = async () => {
    setIsEnabling(true)

    try {
      const registration = await registerServiceWorker()
      if (!registration) {
        alert("Service workers are not supported in your browser")
        setIsEnabling(false)
        return
      }

      const subscription = await subscribeToPushNotifications(registration)
      if (!subscription) {
        alert("Failed to subscribe to notifications. Please check your browser settings.")
        setIsEnabling(false)
        return
      }

      const success = await sendNotificationToServer(subscription)
      if (success) {
        setNotificationsEnabled(true)
        alert("Notifications enabled successfully!")
      } else {
        alert("Failed to save notification settings")
      }
    } catch (error) {
      console.error("[v0] Enable notifications error:", error)
      alert("An error occurred while enabling notifications")
    } finally {
      setIsEnabling(false)
    }
  }

  return (
    <>
      {/* 1. Inject Styles */}
      <style>{hideScrollbarStyle}</style>

      {/* 2. Update Container: Added "no-scrollbar" to existing classes */}
      <div className="h-full overflow-y-auto p-4 space-y-6 no-scrollbar">
        {/* Header */}
       

        {/* User Card */}
        <Card className="p-5 rounded-3xl border-violet-100 shadow-sm bg-gradient-to-br from-violet-50 to-purple-50">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-violet-900">{user?.name}</h3>
              <p className="text-sm text-violet-600 mt-1">{user?.email}</p>
            </div>
            {user?.role === "admin" && (
              <Badge className="bg-amber-100 text-amber-700 text-xs border-0 px-2 py-1">Admin</Badge>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          {/* Profile Section */}
          <Card className="p-5 rounded-3xl border-violet-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-violet-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-violet-600" />
              </div>
              <h3 className="text-base font-bold text-violet-900">Profile</h3>
            </div>
            <p className="text-slate-500 mb-4 text-sm leading-relaxed">
              Update your personal information and student details.
            </p>
            <Button className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-sm py-6 shadow-violet-200 shadow-lg">
              Edit Profile
            </Button>
          </Card>

          {/* Notifications Section */}
          <Card className="p-5 rounded-3xl border-violet-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-violet-900">Push Notifications</h3>
                {notificationsEnabled && (
                  <p className="text-xs text-green-600 flex items-center gap-1 mt-1 font-medium">
                    <BellRing className="w-3 h-3" />
                    Active
                  </p>
                )}
              </div>
            </div>
            <p className="text-slate-500 mb-4 text-sm leading-relaxed">
              Get notified about new tasks and announcements.
            </p>
            {!notificationsEnabled ? (
              <Button
                onClick={handleEnableNotifications}
                disabled={isEnabling}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-sm py-6 shadow-purple-200 shadow-lg"
              >
                {isEnabling ? "Enabling..." : "Enable Notifications"}
              </Button>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
                <p className="text-sm text-green-700 font-medium">Notifications are active</p>
              </div>
            )}
          </Card>

          {/* Logout Button */}
          <Button
            onClick={logout}
            variant="destructive"
            className="w-full py-6 rounded-2xl text-lg bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 mt-4"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </>
  )
}