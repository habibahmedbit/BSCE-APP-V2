import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "BSCE Student Companion",
  description: "Your comprehensive dashboard for Civil Engineering studies",
  generator: "v0.app",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      {/* CHANGED: 
         1. Removed 'flex items-center justify-center' (which centered the box)
         2. Changed background to 'bg-slate-50' so it matches the app theme everywhere 
      */}
      <body
        className={`${geist.variable} ${geistMono.variable} font-sans antialiased bg-slate-50 min-h-screen`}
      >
        {/* CHANGED:
           1. Removed 'max-w-[420px]' (the phone width limit)
           2. Removed 'shadow-2xl' and borders (no longer needed for a full screen app)
           3. Kept 'h-[100dvh]' so the bottom nav stays pinned at the bottom
        */}
        <div className="w-full h-[100dvh] bg-slate-50 relative flex flex-col">
          
          <AuthProvider>{children}</AuthProvider>
          <Analytics />
          
        </div>
      </body>
    </html>
  )
}