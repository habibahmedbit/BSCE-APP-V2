"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Plus, Trash2, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

// Mock Data Type
interface GcrCode {
  id: string
  subject: string
  code: string
  teacher: string
}

export function GcrView() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"

  // Temporary State (Replace with Database later)
  const [codes, setCodes] = useState<GcrCode[]>([
    { id: "1", subject: "Applied Physics", code: "xqj-29s-kla", teacher: "Engr. Maham Ghouri" },
    { id: "2", subject: "ICT Lab", code: "mwk-921-pos", teacher: "Engr. Zakir Hussain" },
  ])

  // Form State
  const [newSubject, setNewSubject] = useState("")
  const [newCode, setNewCode] = useState("")
  const [newTeacher, setNewTeacher] = useState("")
  const [isAdding, setIsAdding] = useState(false)

  // Copy Feedback State
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubject || !newCode) return

    const newItem: GcrCode = {
      id: Date.now().toString(),
      subject: newSubject,
      code: newCode,
      teacher: newTeacher
    }

    setCodes([...codes, newItem])
    setNewSubject("")
    setNewCode("")
    setNewTeacher("")
    setIsAdding(false)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to remove this code?")) {
      setCodes(codes.filter(c => c.id !== id))
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Classroom Codes</h2>
          <p className="text-sm text-slate-500">Join your Google Classrooms</p>
        </div>
        
        {isAdmin && !isAdding && (
          <Button onClick={() => setIsAdding(true)} size="sm" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
            <Plus className="h-4 w-4 mr-1" /> Add Code
          </Button>
        )}
      </div>

      {/* Admin Add Form */}
      {isAdding && (
        <Card className="p-4 border-violet-100 bg-violet-50/50">
          <form onSubmit={handleAdd} className="space-y-3">
            <Input 
              placeholder="Subject Name (e.g. Calculus)" 
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="bg-white"
              required
            />
            <Input 
              placeholder="Teacher Name (Optional)" 
              value={newTeacher}
              onChange={(e) => setNewTeacher(e.target.value)}
              className="bg-white"
            />
            <Input 
              placeholder="Class Code (e.g. abc-123-xyz)" 
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="bg-white"
              required
            />
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)} className="text-slate-500">Cancel</Button>
              <Button type="submit" className="bg-violet-600 text-white">Save Code</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Codes List */}
      <div className="grid gap-4">
        {codes.map((item) => (
          <Card key={item.id} className="p-4 flex flex-col gap-3 hover:shadow-md transition-shadow border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-900">{item.subject}</h3>
                {item.teacher && <p className="text-xs text-slate-500">{item.teacher}</p>}
              </div>
              {isAdmin && (
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="text-slate-300 hover:text-red-500 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 group relative">
              <code className="flex-1 font-mono text-lg font-bold text-violet-600 tracking-wider text-center">
                {item.code}
              </code>
              
              <button 
                onClick={() => copyToClipboard(item.code, item.id)}
                className="absolute right-2 p-2 text-slate-400 hover:text-violet-600 transition-colors"
                title="Copy Code"
              >
                {copiedId === item.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </Card>
        ))}
        
        {codes.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p>No classroom codes added yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}