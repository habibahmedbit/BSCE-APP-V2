"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Brain, Grid3X3, ArrowLeft } from "lucide-react"

export default function GamesPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </Button>
        <h1 className="text-2xl font-bold text-slate-900">Brain Break 🎮</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        
        {/* Game 1: Tic Tac Toe */}
        <Card 
          onClick={() => router.push("/games/tictactoe")}
          className="p-6 flex flex-col items-center text-center gap-4 hover:shadow-lg transition-all cursor-pointer border-violet-100"
        >
          <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600">
            <Grid3X3 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">Tic Tac Toe</h3>
            <p className="text-sm text-slate-500">Classic X and O game</p>
          </div>
        </Card>

        <Card 
          onClick={() => router.push("/games/2048")}
          className="p-6 flex flex-col items-center text-center gap-4 hover:shadow-lg transition-all cursor-pointer border-yellow-100"
        >
          <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center text-yellow-600 font-bold text-xl">
            2048
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">2048</h3>
            <p className="text-sm text-slate-500">Join the numbers!</p>
          </div>
        </Card>

        <Card 
          onClick={() => router.push("/games/memory")}
          className="p-6 flex flex-col items-center text-center gap-4 hover:shadow-lg transition-all cursor-pointer border-pink-100"
        >
          <div className="w-16 h-16 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600">
            <Brain className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">Memory Match</h3>
            <p className="text-sm text-slate-500">Train your brain focus</p>
          </div>
        </Card>

      </div>
    </div>
    
  )
}