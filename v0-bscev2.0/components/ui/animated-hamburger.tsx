"use client"

interface AnimatedHamburgerProps {
  isOpen: boolean
  onClick: () => void
  className?: string
}

export function AnimatedHamburger({ isOpen, onClick, className = "" }: AnimatedHamburgerProps) {
  return (
    <button
      onClick={onClick}
      className={`relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full transition-all duration-300 ${className}`}
      aria-label="Toggle Menu"
    >
      {/* Top Line */}
      <span
        className={`h-0.5 w-6 rounded-full bg-slate-700 transition-all duration-300 ease-in-out ${
          isOpen ? "translate-y-2 rotate-45 bg-red-500" : ""
        }`}
      />
      
      {/* Middle Line */}
      <span
        className={`h-0.5 w-6 rounded-full bg-slate-700 transition-all duration-300 ease-in-out ${
          isOpen ? "opacity-0" : "opacity-100"
        }`}
      />
      
      {/* Bottom Line */}
      <span
        className={`h-0.5 w-6 rounded-full bg-slate-700 transition-all duration-300 ease-in-out ${
          isOpen ? "-translate-y-2 -rotate-45 bg-red-500" : ""
        }`}
      />
    </button>
  )
}