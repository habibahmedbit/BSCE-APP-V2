import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { UserTaskCompletion } from "@/lib/db-models"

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

    const { taskId, completed } = await request.json()

    if (!taskId || typeof completed !== "boolean") {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 })
    }

    const db = await getDatabase()
    const userId = new ObjectId(payload.userId)
    const taskObjectId = new ObjectId(taskId)

    // Upsert user task completion
    const completion: UserTaskCompletion = {
      userId,
      taskId: taskObjectId,
      completed,
      completedAt: completed ? new Date() : undefined,
      updatedAt: new Date(),
    }

    await db.collection("userTaskCompletions").updateOne(
      { userId, taskId: taskObjectId },
      {
        $set: completion,
      },
      { upsert: true },
    )

    return NextResponse.json({ success: true, completed })
  } catch (error) {
    console.error("[v0] Toggle task error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
