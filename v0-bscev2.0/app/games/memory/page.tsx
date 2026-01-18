"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ArrowLeft, RefreshCw } from "lucide-react"

const EMOJIS = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"]

export default function MemoryGame() {
  const router = useRouter()
  const [cards, setCards] = useState<any[]>([])
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [moves, setMoves] = useState(0)

  // Shuffle cards on load
  useEffect(() => {
    shuffleCards()
  }, [])

  const shuffleCards = () => {
    const shuffled = [...EMOJIS, ...EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }))
    
    setCards(shuffled)
    setFlipped([])
    setMatched([])
    setMoves(0)
  }

  const handleCardClick = (index: number) => {
    // Prevent clicking if already flipped, matched, or if 2 cards are already open
    if (flipped.includes(index) || matched.includes(index) || flipped.length === 2) return

    const newFlipped = [...flipped, index]
    setFlipped(newFlipped)

    // Check match if 2 cards are flipped
    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      const [first, second] = newFlipped
      if (cards[first].emoji === cards[second].emoji) {
        setMatched(prev => [...prev, first, second])
        setFlipped([])
      } else {
        setTimeout(() => setFlipped([]), 1000)
      }
    }
  }

  const isWin = matched.length === cards.length && cards.length > 0

  return (
    <div className="min-h-screen bg-pink-50 flex flex-col items-center justify-center p-4">
      
      <div className="w-full max-w-md flex items-center justify-between mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-6 h-6 text-pink-900" />
        </Button>
        <div className="text-center">
            <h1 className="text-xl font-bold text-pink-900">Memory Match</h1>
            <p className="text-xs text-pink-600 font-medium">Moves: {moves}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={shuffleCards}>
           <RefreshCw className="w-5 h-5 text-pink-900" />
        </Button>
      </div>

      {isWin && (
          <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-xl text-center animate-bounce">
              <p className="font-bold">🎉 Brain Sharp! You won in {moves} moves!</p>
          </div>
      )}

      <div className="grid grid-cols-4 gap-3 w-full max-w-md">
        {cards.map((card, i) => {
          const isFlipped = flipped.includes(i) || matched.includes(i)
          return (
            <button
              key={i}
              onClick={() => handleCardClick(i)}
              className={`aspect-square rounded-xl text-3xl flex items-center justify-center transition-all duration-300 transform 
                ${isFlipped ? "rotate-y-180 bg-white shadow-md" : "bg-pink-200 text-transparent"}
              `}
            >
              {isFlipped ? card.emoji : "?"}
            </button>
          )
        })}
      </div>

    </div>
  )
}