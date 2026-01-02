import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth-utils"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import type { Task } from "@/lib/db-models"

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

    const { title, subject, dueDate } = await request.json()

    if (!title) {
      return NextResponse.json({ message: "Title is required" }, { status: 400 })
    }

    const db = await getDatabase()

    const newTask: Task = {
      title,
      subject,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      createdAt: new Date(),
      createdBy: new ObjectId(payload.userId),
    }

    const result = await db.collection("tasks").insertOne(newTask)

    return NextResponse.json({
      task: {
        id: result.insertedId.toString(),
        ...newTask,
      },
    })
  } catch (error) {
    console.error("[v0] Create task error:", error)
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

    const { taskId } = await request.json()

    if (!taskId) {
      return NextResponse.json({ message: "Task ID is required" }, { status: 400 })
    }

    const db = await getDatabase()
    await db.collection("tasks").deleteOne({ _id: new ObjectId(taskId) })
    await db.collection("userTaskCompletions").deleteMany({ taskId: new ObjectId(taskId) })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete task error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
