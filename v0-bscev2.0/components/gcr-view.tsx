"use client"

import { useState, useEffect } from "react"
import { Copy, Check, BookOpen, User, Loader2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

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
      </div>

      {isLoading && <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500"/></div>}

      {!isLoading && codes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-50 rounded-lg border border-slate-100 border-dashed">
            <div className="bg-white p-4 rounded-full shadow-sm mb-3">
                <BookOpen className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">No Classroom Codes Yet</h3>
            <p className="text-slate-500 max-w-sm mt-2">
                The admin hasn't posted any classroom codes yet. Please check back later!
            </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {!isLoading && codes.map((item) => (
          <Card key={item._id} className="group relative overflow-hidden border-slate-200 hover:border-blue-300 transition-all hover:shadow-lg">
            <div className="p-5 space-y-4">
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

              <div 
                className="bg-slate-5 border border-slate-100 rounded-lg p-3 flex items-center justify-between cursor-pointer group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors"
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
          </Card>
        ))}
      </div>
    </div>
  )
}