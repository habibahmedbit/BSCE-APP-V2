"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RefreshCw, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function TicTacToe() {
  const router = useRouter()
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isXNext, setIsXNext] = useState(true)

  const winner = calculateWinner(board)
  const isDraw = !winner && board.every(Boolean)

  const handleClick = (index: number) => {
    if (board[index] || winner) return

    const newBoard = [...board]
    newBoard[index] = isXNext ? "X" : "O"
    setBoard(newBoard)
    setIsXNext(!isXNext)
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setIsXNext(true)
  }

  return (
    <div className="min-h-screen bg-violet-50 flex flex-col items-center justify-center p-4">
      
      {/* Header */}
      <div className="w-full max-w-sm flex items-center justify-between mb-8">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-6 h-6 text-violet-900" />
        </Button>
        <h1 className="text-xl font-bold text-violet-900">Tic Tac Toe</h1>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <Card className="p-6 bg-white shadow-xl rounded-3xl w-full max-w-sm">
        
        {/* Status Text */}
        <div className="text-center mb-6">
          {winner ? (
            <h2 className="text-2xl font-bold text-green-600 animate-bounce">Winner: {winner}! 🎉</h2>
          ) : isDraw ? (
            <h2 className="text-2xl font-bold text-slate-500">It's a Draw! 🤝</h2>
          ) : (
            <h2 className="text-xl font-medium text-slate-700">
              Player: <span className="font-bold text-violet-600">{isXNext ? "X" : "O"}</span>
            </h2>
          )}
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {board.map((cell, i) => (
            <button
              key={i}
              onClick={() => handleClick(i)}
              className={`h-24 rounded-xl text-4xl font-bold transition-all shadow-sm
                ${cell === "X" ? "bg-violet-100 text-violet-600" : cell === "O" ? "bg-pink-100 text-pink-600" : "bg-slate-50 hover:bg-slate-100"}
              `}
            >
              {cell}
            </button>
          ))}
        </div>

        <Button onClick={resetGame} className="w-full bg-slate-900 text-white py-6 rounded-xl">
          <RefreshCw className="w-4 h-4 mr-2" /> Restart Game
        </Button>
      </Card>
    </div>
  )
}

function calculateWinner(squares: any[]) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ]
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i]
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a]
    }
  }
  return null
}