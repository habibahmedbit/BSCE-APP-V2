import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { NotificationSubscription } from "@/lib/db-models"

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ message: "Invalid token" }, { status: 401 })
    }

    const subscription = await request.json()

    const db = await getDatabase()
    const userId = new ObjectId(payload.userId)

    const notificationSub: NotificationSubscription = {
      userId,
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
      createdAt: new Date(),
    }

    // Upsert subscription (update if exists, insert if not)
    await db.collection("notificationSubscriptions").updateOne(
      { userId },
      {
        $set: notificationSub,
      },
      { upsert: true },
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Subscribe to notifications error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
