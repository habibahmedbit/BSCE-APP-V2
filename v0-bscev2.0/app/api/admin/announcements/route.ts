import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { Announcement } from "@/lib/db-models"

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

    const { title, message, priority } = await request.json()

    if (!title || !message) {
      return NextResponse.json({ message: "Title and message are required" }, { status: 400 })
    }

    const db = await getDatabase()

    const newAnnouncement: Announcement = {
      title,
      message,
      priority: priority || "low",
      createdAt: new Date(),
      createdBy: new ObjectId(payload.userId),
    }

    const result = await db.collection("announcements").insertOne(newAnnouncement)

    return NextResponse.json({
      announcement: {
        id: result.insertedId.toString(),
        ...newAnnouncement,
      },
    })
  } catch (error) {
    console.error("[v0] Create announcement error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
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

    const { announcementId } = await request.json()

    if (!announcementId) {
      return NextResponse.json({ message: "Announcement ID is required" }, { status: 400 })
    }

    const db = await getDatabase()
    await db.collection("announcements").deleteOne({ _id: new ObjectId(announcementId) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete announcement error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
