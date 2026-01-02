"use client"

export function CalculatorView() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 animate-in fade-in duration-500">
      <div className="w-20 h-20 bg-violet-100 text-violet-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
        <span className="text-4xl">🧮</span>
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">GPA Calculator</h2>
      <p className="text-slate-500 max-w-xs mx-auto">Coming soon! Calculate your semester GPA and track your CGPA progress here.</p>
    </div>
  )
}