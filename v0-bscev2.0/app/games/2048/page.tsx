"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ArrowLeft, RefreshCw, Trophy } from "lucide-react"

export default function Game2048() {
  const router = useRouter()
  const [board, setBoard] = useState<number[]>(Array(16).fill(0))
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  
  // Swipe references
  const touchStart = useRef({ x: 0, y: 0 })
  const touchEnd = useRef({ x: 0, y: 0 })

  // Initialize Game
  useEffect(() => {
    startNewGame()
    const savedBest = localStorage.getItem("2048-best")
    if (savedBest) setBestScore(parseInt(savedBest))
  }, [])

  // Save best score
  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score)
      localStorage.setItem("2048-best", score.toString())
    }
  }, [score, bestScore])

  // 🎮 KEYBOARD CONTROLS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault()
        move(e.key.replace("Arrow", "").toLowerCase())
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [board, gameOver])

  const startNewGame = () => {
    const newBoard = Array(16).fill(0)
    addNewTile(newBoard)
    addNewTile(newBoard)
    setBoard(newBoard)
    setScore(0)
    setGameOver(false)
  }

  const addNewTile = (currentBoard: number[]) => {
    const emptyTiles = currentBoard
      .map((val, idx) => (val === 0 ? idx : -1))
      .filter((val) => val !== -1)

    if (emptyTiles.length === 0) return

    const randomPos = emptyTiles[Math.floor(Math.random() * emptyTiles.length)]
    currentBoard[randomPos] = Math.random() < 0.9 ? 2 : 4
  }

  // 🧠 GAME LOGIC
  const move = (direction: string) => {
    if (gameOver) return

    let newBoard = [...board]
    let moved = false
    let addedScore = 0

    const processLine = (line: number[]) => {
      let filtered = line.filter((val) => val !== 0)
      for (let i = 0; i < filtered.length - 1; i++) {
        if (filtered[i] === filtered[i + 1]) {
          filtered[i] *= 2
          addedScore += filtered[i]
          filtered[i + 1] = 0
        }
      }
      filtered = filtered.filter((val) => val !== 0)
      while (filtered.length < 4) filtered.push(0)
      return filtered
    }

    if (direction === "left" || direction === "right") {
      for (let i = 0; i < 4; i++) {
        let row = newBoard.slice(i * 4, i * 4 + 4)
        if (direction === "right") row.reverse()
        let processed = processLine(row)
        if (direction === "right") processed.reverse()
        for (let j = 0; j < 4; j++) {
            if (newBoard[i * 4 + j] !== processed[j]) moved = true
            newBoard[i * 4 + j] = processed[j]
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        let col = [newBoard[i], newBoard[i+4], newBoard[i+8], newBoard[i+12]]
        if (direction === "down") col.reverse()
        let processed = processLine(col)
        if (direction === "down") processed.reverse()
        for (let j = 0; j < 4; j++) {
            if (newBoard[i + j*4] !== processed[j]) moved = true
            newBoard[i + j*4] = processed[j]
        }
      }
    }

    if (moved) {
      addNewTile(newBoard)
      setBoard(newBoard)
      setScore(s => s + addedScore)
      if (checkGameOver(newBoard)) setGameOver(true)
    }
  }

  const checkGameOver = (currentBoard: number[]) => {
    if (currentBoard.includes(0)) return false
    for (let i = 0; i < 16; i++) {
      if (i % 4 !== 3 && currentBoard[i] === currentBoard[i + 1]) return false
      if (i < 12 && currentBoard[i] === currentBoard[i + 4]) return false
    }
    return true
  }

  // 👆 SWIPE HANDLERS
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEnd.current = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
    handleSwipe()
  }

  const handleSwipe = () => {
    const diffX = touchStart.current.x - touchEnd.current.x
    const diffY = touchStart.current.y - touchEnd.current.y

    // Minimum swipe distance to trigger (prevents accidental taps)
    if (Math.abs(diffX) < 30 && Math.abs(diffY) < 30) return

    if (Math.abs(diffX) > Math.abs(diffY)) {
      // Horizontal Swipe
      move(diffX > 0 ? "left" : "right")
    } else {
      // Vertical Swipe
      move(diffY > 0 ? "up" : "down")
    }
  }

  // 🎨 DYNAMIC BACKGROUND COLOR
  const getBackgroundColor = () => {
    if (score < 100) return "bg-violet-100"       // Starter Level
    if (score < 500) return "bg-blue-100"         // Level 2
    if (score < 1000) return "bg-pink-100"        // Level 3
    if (score < 2000) return "bg-orange-100"      // Level 4
    if (score < 4000) return "bg-purple-200"      // Expert
    return "bg-slate-900"                         // Master (Dark Mode)
  }

  // 🎨 TILE COLORS
  const getTileColor = (value: number) => {
    const colors: {[key:number]: string} = {
      0: "bg-white/40", // Transparent empty tiles
      2: "bg-white text-slate-700 shadow-sm",
      4: "bg-violet-100 text-violet-800 shadow-sm",
      8: "bg-violet-200 text-violet-900 shadow-md",
      16: "bg-violet-300 text-violet-900 shadow-md",
      32: "bg-violet-400 text-white shadow-lg",
      64: "bg-violet-500 text-white shadow-lg",
      128: "bg-pink-400 text-white shadow-xl",
      256: "bg-pink-500 text-white shadow-xl",
      512: "bg-orange-400 text-white shadow-xl",
      1024: "bg-orange-500 text-white shadow-2xl",
      2048: "bg-yellow-500 text-white shadow-2xl border-2 border-yellow-200",
    }
    return colors[value] || "bg-slate-900 text-white"
  }

  return (
    <div 
      className={`min-h-screen ${getBackgroundColor()} transition-colors duration-1000 flex flex-col items-center justify-center p-6 touch-none overflow-hidden`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      
      {/* Header */}
      <div className="w-full max-w-[340px] flex items-center justify-between mb-8 animate-in slide-in-from-top-4 duration-700">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.back()}
          className="bg-white/50 backdrop-blur-md hover:bg-white/80"
        >
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </Button>
        
        <div className="flex gap-3">
            <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm text-center min-w-[80px]">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Score</p>
                <p className="font-bold text-slate-900 text-lg">{score}</p>
            </div>
            <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm text-center min-w-[80px]">
                <p className="text-[10px] uppercase font-bold text-amber-600 tracking-wider flex items-center justify-center gap-1">
                    <Trophy className="w-3 h-3" /> Best
                </p>
                <p className="font-bold text-slate-900 text-lg">{bestScore}</p>
            </div>
        </div>
      </div>

      {/* GAME BOARD CONTAINER */}
      <div className="relative bg-black/10 backdrop-blur-sm p-4 rounded-3xl w-full max-w-[340px] aspect-square shadow-2xl">
        
        {/* GRID LAYOUT - Using absolute positioning for stability could be complex, 
            so we stick to a rigid grid which prevents shape shifting */}
        <div className="grid grid-cols-4 grid-rows-4 gap-3 h-full w-full">
            {board.map((tile, i) => (
                <div 
                    key={i} 
                    className={`
                      relative w-full h-full rounded-xl flex items-center justify-center 
                      text-2xl font-bold select-none transition-all duration-150 ease-in-out
                      ${getTileColor(tile)}
                      ${tile > 0 ? 'scale-100' : 'scale-100'} 
                    `}
                >
                    {/* Only show number if > 0 */}
                    {tile > 0 && (
                      <span className="animate-in zoom-in-50 duration-200">
                        {tile}
                      </span>
                    )}
                </div>
            ))}
        </div>

        {/* Game Over Overlay */}
        {gameOver && (
            <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center animate-in fade-in duration-500">
                <h2 className="text-4xl font-black text-slate-800 mb-2">Game Over!</h2>
                <p className="text-slate-600 font-medium mb-6">You scored {score} points</p>
                <Button onClick={startNewGame} className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-6 rounded-2xl text-lg font-bold shadow-lg transform transition active:scale-95">
                    <RefreshCw className="w-5 h-5 mr-2" /> Try Again
                </Button>
            </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-8 text-center opacity-60">
        <p className="text-sm font-medium text-slate-700 animate-pulse">
          Swipe to move • Join the numbers
        </p>
      </div>

    </div>
  )
}