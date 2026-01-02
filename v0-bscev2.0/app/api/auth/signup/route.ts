import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { hashPassword, createToken, validateNUEmail } from "@/lib/auth-utils"
import type { User } from "@/lib/db-models"

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 })
    }

    if (!validateNUEmail(email)) {
      return NextResponse.json({ message: "Only @nu.edu.pk email addresses are allowed" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters" }, { status: 400 })
    }

    const db = await getDatabase()
    const existingUser = await db.collection("users").findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return NextResponse.json({ message: "Email already registered" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const newUser: User = {
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: "student", // Default role is student
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("users").insertOne(newUser)

    const token = await createToken({
      userId: result.insertedId.toString(),
      email: newUser.email,
      role: newUser.role,
    })

    const response = NextResponse.json({
      user: {
        id: result.insertedId.toString(),
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
    })

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch (error) {
    console.error("[v0] Signup error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
