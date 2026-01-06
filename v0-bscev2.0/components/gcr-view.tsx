"use client"

import { useState, useEffect } from "react"
import { Plus, Trash2, Copy, Check, BookOpen, User, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Type Definition
interface GcrCode {
  _id: string;
  subject: string;
  code: string;
  teacher?: string;
  section?: string;
}

export function GcrView() {
  const [codes, setCodes] = useState<GcrCode[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Form State
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState({ subject: "", code: "", teacher: "" })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchCodes()
  }, [])

  const fetchCodes = async () => {
    try {
      const res = await fetch("/api/gcr")
      if (res.ok) {
        const data = await res.json()
        setCodes(data)
      }
    } catch (e) {
      console.error("Fetch error:", e)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const res = await fetch("/api/gcr", {
        method: "POST",
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        await fetchCodes() // Refresh list
        setFormData({ subject: "", code: "", teacher: "" })
        setIsAdding(false)
      }
    } catch (error) {
      alert("Failed to save code")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if(!confirm("Delete this code?")) return;
    setCodes(codes.filter(c => c._id !== id)) // Optimistic update
    await fetch("/api/gcr?id=" + id, { method: "DELETE" })
  }

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Classroom Codes</h2>
          <p className="text-slate-500">Access codes for all your subjects</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="bg-blue-600 hover:bg-blue-700">
          {isAdding ? "Close Form" : "Add New Code"}
        </Button>
      </div>

      {/* Add Form */}
      {isAdding && (
        <Card className="p-6 border-blue-100 bg-blue-50/30 animate-in slide-in-from-top-4">
          <form onSubmit={handleSave} className="grid gap-4 md:grid-cols-3">
            <Input 
              placeholder="Subject (e.g. Calculus)" 
              value={formData.subject}
              onChange={e => setFormData({...formData, subject: e.target.value})}
              required 
              className="bg-white"
            />
            <Input 
              placeholder="Teacher Name" 
              value={formData.teacher}
              onChange={e => setFormData({...formData, teacher: e.target.value})}
              className="bg-white"
            />
            <div className="flex gap-2">
              <Input 
                placeholder="Class Code" 
                value={formData.code}
                onChange={e => setFormData({...formData, code: e.target.value})}
                required 
                className="bg-white"
              />
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500"/></div>}

      {/* Grid View */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {!isLoading && codes.map((item) => (
          <Card key={item._id} className="group relative overflow-hidden border-slate-200 hover:border-blue-300 transition-all hover:shadow-lg">
            <div className="p-5 space-y-4">
              
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                    <h3 className="font-semibold text-slate-900 truncate max-w-[150px]" title={item.subject}>
                      {item.subject}
                    </h3>
                  </div>
                  {item.teacher && (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <User className="h-3 w-3" />
                      <span>{item.teacher}</span>
                    </div>
                  )}
                </div>
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-mono">
                  {item.section || "A"}
                </Badge>
              </div>

              {/* Code Box */}
              <div 
                className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex items-center justify-between cursor-pointer group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors"
                onClick={() => copyCode(item.code, item._id)}
              >
                <code className="text-lg font-bold text-slate-700 tracking-wider">
                  {item.code}
                </code>
                {copiedId === item._id ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                )}
              </div>
            </div>

            {/* Delete Button (Visible on Hover) */}
            <button 
              onClick={() => handleDelete(item._id)}
              className="absolute top-2 right-2 p-2 bg-white/80 rounded-full text-slate-300 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>
    </div>
  )
}