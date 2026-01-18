"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Download, Share, MoreVertical, X, ArrowUpRight } from "lucide-react"

export function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showIOSInstructions, setShowIOSInstructions] = useState(false)
  const [showAndroidInstructions, setShowAndroidInstructions] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream)
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  }, [])

  const handleInstallClick = () => {
    if (isIOS) {
      // 1. iOS always needs manual instructions
      setShowIOSInstructions(true)
    } else if (deferredPrompt) {
      // 2. If browser is ready, show native prompt
      deferredPrompt.prompt()
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setDeferredPrompt(null)
        }
      })
    } else {
      // 3. Fallback: Browser isn't helping, show manual Android instructions
      setShowAndroidInstructions(true)
    }
  }

  if (!mounted || isStandalone) return null

  return (
    <>
      <Button 
        onClick={handleInstallClick}
        variant="outline" 
        className="gap-2 bg-white/80 backdrop-blur-sm border-violet-200 text-violet-700 hover:bg-violet-50"
      >
        <Download className="w-4 h-4" />
        Install App
      </Button>

      {/* 📱 iOS Instructions Modal */}
      {showIOSInstructions && (
        <InstructionModal onClose={() => setShowIOSInstructions(false)} title="Install on iOS">
           <div className="space-y-4 text-sm text-slate-600">
              <p>To install this app on your iPhone/iPad:</p>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                 <Share className="w-5 h-5 text-blue-500" />
                 <span>1. Tap the <b>Share</b> button in your browser bar.</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                 <ArrowUpRight className="w-5 h-5 text-slate-700" />
                 <span>2. Scroll down and tap <b>Add to Home Screen</b>.</span>
              </div>
            </div>
        </InstructionModal>
      )}

      {/* 🤖 Android / Chrome Instructions Modal (Fallback) */}
      {showAndroidInstructions && (
        <InstructionModal onClose={() => setShowAndroidInstructions(false)} title="Install App">
           <div className="space-y-4 text-sm text-slate-600">
              <p>It looks like the automatic popup is disabled. You can install manually:</p>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                 <MoreVertical className="w-5 h-5 text-slate-700" />
                 <span>1. Tap the <b>three dots</b> in the top corner of Chrome.</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                 <Download className="w-5 h-5 text-violet-600" />
                 <span>2. Tap <b>Install App</b> or <b>Add to Home Screen</b>.</span>
              </div>
            </div>
        </InstructionModal>
      )}
    </>
  )
}

function InstructionModal({ children, title, onClose }: { children: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4 relative animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 text-violet-800 mb-2">
           <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
             <Download className="w-5 h-5 text-violet-600" />
           </div>
           <h3 className="font-bold text-lg">{title}</h3>
        </div>

        {children}

        <Button onClick={onClose} className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl py-4 mt-2">
          Got it
        </Button>
      </div>
    </div>
  )
}   