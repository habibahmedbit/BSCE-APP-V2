import type { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  email: string
  password: string // hashed
  name: string
  role: "student" | "admin"
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  _id?: ObjectId
  title: string
  subject?: string
  dueDate?: Date
  section: string
  createdAt: Date
  createdBy: ObjectId // admin user id
}

export interface UserTaskCompletion {
  _id?: ObjectId
  userId: ObjectId
  taskId: ObjectId
  completed: boolean
  completedAt?: Date
  updatedAt: Date
}

export interface Announcement {
  _id?: ObjectId
  title: string
  message: string
  priority: "high" | "medium" | "low"
  createdAt: Date
  createdBy: ObjectId // admin user id
}

export interface ClassSchedule {
  _id?: ObjectId
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday"
  time: string
  subject: string
  venue: string
  instructor: string
  color: string
}

export interface NotificationSubscription {
  _id?: ObjectId
  userId: ObjectId
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
  createdAt: Date
}
