"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("") // 1. NEW: State for Name
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      // 2. NEW: Send 'name' along with email and password
      await login(email, password, name)
      
      router.push("/") 
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur-sm shadow-xl rounded-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-violet-900 mb-2">Welcome</h1>
          <p className="text-sm text-violet-600">Enter your details to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* 3. NEW: Full Name Input */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-violet-900 mb-1.5">
              Full Name (Optional)
            </label>
            <Input
              id="name"
              type="text"
              placeholder="e.g. John"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400 py-6"
            />
            <p className="text-[10px] text-slate-400 mt-1 ml-1">
              Only needed if this is your first time logging in.
            </p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-violet-900 mb-1.5">
              NU Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="your.name@nu.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400 py-6"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-violet-900 mb-1.5">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400 py-6"
            />
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm p-4 rounded-2xl border border-red-200 text-center">{error}</div>}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl py-6 text-base font-bold shadow-lg shadow-violet-200 mt-2"
          >
            {isLoading ? "Signing in..." : "Start Using App"}
          </Button>
        </form>

        <div className="mt-8 text-center border-t border-slate-100 pt-6">
          <p className="text-xs text-slate-400">
            First time here? Just enter your details above and we'll create your account automatically.
          </p>
        </div>
      </Card>
    </div>
  )
}