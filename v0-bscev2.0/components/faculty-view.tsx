"use client"

export function FacultyView() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 animate-in fade-in duration-500">
      <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
        <span className="text-4xl">👨‍🏫</span>
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Faculty Directory</h2>
      <p className="text-slate-500 max-w-xs mx-auto">Find teacher emails, room numbers, and consultation hours here.</p>
    </div>
  )
}