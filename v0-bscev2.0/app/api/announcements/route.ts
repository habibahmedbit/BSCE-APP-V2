import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import type { Announcement } from "@/lib/db-models"

export async function GET() {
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

    const db = await getDatabase()

    // Get all announcements sorted by most recent
    const announcements = (await db
      .collection("announcements")
      .find()
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray()) as Announcement[]

    const announcementsFormatted = announcements.map((announcement) => ({
      id: announcement._id!.toString(),
      title: announcement.title,
      message: announcement.message,
      priority: announcement.priority,
      createdAt: announcement.createdAt,
    }))

    return NextResponse.json({ announcements: announcementsFormatted })
  } catch (error) {
    console.error("[v0] Get announcements error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
