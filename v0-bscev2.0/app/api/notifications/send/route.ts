import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import webpush from "web-push"
import type { NotificationSubscription } from "@/lib/db-models"

// Configure web-push
webpush.setVapidDetails(
  "mailto:admin@nu.edu.pk",
  process.env.VAPID_PUBLIC_KEY ||
    "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
  process.env.VAPID_PRIVATE_KEY || "UUxI4O8-FbRouAevSmBQ6o8aTgkGpjtOYdDbYBYPM9U",
)

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized - Admin access required" }, { status: 403 })
    }

    const { title, body, type } = await request.json()

    if (!title || !body) {
      return NextResponse.json({ message: "Title and body are required" }, { status: 400 })
    }

    const db = await getDatabase()

    // Get all subscriptions
    const subscriptions = (await db
      .collection("notificationSubscriptions")
      .find()
      .toArray()) as NotificationSubscription[]

    const notificationPayload = JSON.stringify({
      title,
      body,
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      data: {
        type: type || "general",
        timestamp: Date.now(),
      },
    })

    // Send notifications to all subscribed users
    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth,
            },
          },
          notificationPayload,
        )
      } catch (error) {
        console.error("[v0] Failed to send notification to user:", sub.userId, error)
        // Remove invalid subscriptions
        if (error instanceof Error && (error.message.includes("410") || error.message.includes("404"))) {
          await db.collection("notificationSubscriptions").deleteOne({ _id: sub._id })
        }
      }
    })

    await Promise.all(sendPromises)

    return NextResponse.json({ success: true, sent: subscriptions.length })
  } catch (error) {
    console.error("[v0] Send notifications error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
