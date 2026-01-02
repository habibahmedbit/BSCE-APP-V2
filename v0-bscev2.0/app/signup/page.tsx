"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import Link from "next/link"

export default function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      await login(email, password, name)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 bg-white/90 backdrop-blur-sm shadow-xl rounded-3xl">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-violet-900 mb-1">Create Account</h1>
          <p className="text-sm text-violet-600">Join BSCE Student Companion</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-medium text-violet-900 mb-1.5">
              Full Name
            </label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-medium text-violet-900 mb-1.5">
              NU Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="your.name@nu.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400"
            />
            <p className="text-xs text-violet-500 mt-1">Only @nu.edu.pk emails are allowed</p>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-violet-900 mb-1.5">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Create a password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-2xl border-violet-200 focus:border-violet-400 focus:ring-violet-400"
            />
          </div>

          {error && <div className="bg-red-50 text-red-600 text-xs p-3 rounded-2xl border border-red-200">{error}</div>}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl py-5 font-medium"
          >
            {isLoading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-violet-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-violet-700 hover:text-violet-900">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  )
}
