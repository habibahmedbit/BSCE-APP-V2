import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { Task, UserTaskCompletion } from "@/lib/db-models"

export async function GET(request: Request) {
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

    // Get section from query params or user payload
    const { searchParams } = new URL(request.url)
    const section = searchParams.get("section") || payload.section

    if (!section) {
      return NextResponse.json({ message: "Section is required" }, { status: 400 })
    }

    const db = await getDatabase()
    const userId = new ObjectId(payload.userId)

    // Get tasks filtered by section
    const tasks = (await db.collection("tasks").find({ section }).sort({ createdAt: -1 }).toArray()) as Task[]

    // Get user's task completions
    const completions = (await db.collection("userTaskCompletions").find({ userId }).toArray()) as UserTaskCompletion[]

    const completionMap = new Map(completions.map((c) => [c.taskId.toString(), c.completed]))

    // Merge tasks with completion status
    const tasksWithCompletion = tasks.map((task) => ({
      id: task._id!.toString(),
      title: task.title,
      subject: task.subject,
      dueDate: task.dueDate,
      section: task.section,
      completed: completionMap.get(task._id!.toString()) || false,
    }))

    return NextResponse.json({ tasks: tasksWithCompletion })
  } catch (error) {
    console.error("[v0] Get tasks error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

