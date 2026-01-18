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
  description: "Your comprehensive dashboard for Computer Engineering studies",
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
  openGraph: {
    title: "BSCE Student Companion",
    description: "Your comprehensive dashboard for Computer Engineering studies",
    images: [
      {
        url: '/icon.svg", type: "image/svg+xml', // 👈 This sets the image for link previews
        width: 800,
        height: 600,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${geist.variable} ${geistMono.variable} font-sans antialiased bg-slate-50 min-h-screen`}
        suppressHydrationWarning={true}
      >
        
        <div className="w-full h-[100dvh] bg-slate-50 relative flex flex-col">
          
          <AuthProvider>{children}</AuthProvider>
          <Analytics />
          
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('✅ Service Worker Registered with scope:', registration.scope);
                    })
                    .catch(function(error) {
                      console.log('❌ Service Worker Registration failed:', error);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}