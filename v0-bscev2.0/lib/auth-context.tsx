"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

// ✅ FIX 1: Add 'section' to the User type definition
type User = {
  id: string
  name: string
  email: string
  role: "student" | "admin"
  section: string // <--- Added this so the app knows it exists
}

type AuthContextType = {
  user: User | null
  login: (email: string, pass: string, name?: string, section?: string) => Promise<void> 
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem("user")
    const storedToken = localStorage.getItem("token")

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, pass: string, name?: string, section?: string) => {
    
    // ⚠️ NOTE: You are using the Render URL here. 
    // If you are testing locally, make sure your backend is updated on Render
    // OR change this to "http://localhost:5000/api/auth/login"
    const response = await fetch("https://bsce-app-v2-0-backend.onrender.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass, name, section }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Login failed")
    }

    // ✅ FIX 2: Save the Token!
    // The backend sends { token, user }. We must save both.
    localStorage.setItem("token", data.token) 
    localStorage.setItem("user", JSON.stringify(data.user))

    setUser(data.user)
    
    // Redirect to home/dashboard
    router.push("/") 
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("token") // Clear token too
    router.push("/login")
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}