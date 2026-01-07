"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Plus, Trash2, RotateCcw, Calculator, 
  ChevronDown, GraduationCap, X 
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"

// --- 1. CONFIGURATION ---

const GRADE_POINTS: Record<string, number> = {
  "A": 4.0, "A-": 3.67, "B+": 3.33, "B": 3.0, "B-": 2.67,
  "C+": 2.33, "C": 2.0, "C-": 1.67, "D+": 1.33, "D": 1.0, "F": 0.0
}

const getGradeFromPercentage = (pct: number) => {
  if (pct >= 86) return "A";
  if (pct >= 82) return "A-";
  if (pct >= 78) return "B+";
  if (pct >= 74) return "B";
  if (pct >= 70) return "B-";
  if (pct >= 66) return "C+";
  if (pct >= 62) return "C";
  if (pct >= 58) return "C-";
  if (pct >= 54) return "D+";
  if (pct >= 50) return "D";
  return "F";
}

const DEFAULT_SUBJECTS = [
  { name: "ICT - Lab (CL1009)", credits: 1 },
  { name: "ICT Theory (CS1009)", credits: 2 },
  { name: "Occupational Health (MG1008)", credits: 1 },
  { name: "Applied Calculus (MT1001)", credits: 3 },
  { name: "Applied Physics - Lab (NL1007)", credits: 1 },
  { name: "Applied Physics (NS1007)", credits: 2 },
  { name: "English Language (SS1005)", credits: 3 },
  { name: "Islamic Studies (SS1007)", credits: 2 },
  { name: "Ideology of Pakistan (SS1013)", credits: 2 },
]

type SubjectRow = {
  id: number
  name: string
  credits: number
  grade: string 
  isCustom: boolean
  excluded: boolean 
}

// --- 2. SUB-COMPONENT: DYNAMIC GRADE CALCULATOR ---

type GradeItem = {
  id: string
  label: string
  obtained: number
  isFixed: boolean // If true, user can't delete or rename
}

function GradeCalculatorModal({ 
  subjectName, 
  onSave 
}: { 
  subjectName: string, 
  onSave: (grade: string) => void 
}) {
  const [isOpen, setIsOpen] = useState(false)
  
  // Default Items
  const [items, setItems] = useState<GradeItem[]>([
    { id: 'mid1', label: 'Midterm 1', obtained: 0, isFixed: true },
    { id: 'mid2', label: 'Midterm 2', obtained: 0, isFixed: true },
    { id: 'final', label: 'Final Exam', obtained: 0, isFixed: true },
    { id: 'assign', label: 'Assignments', obtained: 0, isFixed: true },
    { id: 'quiz', label: 'Quizzes', obtained: 0, isFixed: true },
  ])

  const [totalObtained, setTotalObtained] = useState(0)
  const [calculatedGrade, setCalculatedGrade] = useState("F")

  // Auto-Calculate Total
  useEffect(() => {
    const sum = items.reduce((acc, item) => acc + (item.obtained || 0), 0)
    setTotalObtained(parseFloat(sum.toFixed(2)))
    setCalculatedGrade(getGradeFromPercentage(sum))
  }, [items])

  const updateObtained = (id: string, val: string) => {
    const num = parseFloat(val)
    // Allow empty string input for better UX, default to 0 for math
    const safeNum = isNaN(num) ? 0 : num
    
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, obtained: safeNum } : item
    ))
  }

  const updateLabel = (id: string, val: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, label: val } : item
    ))
  }

  const addItem = () => {
    const newItem: GradeItem = {
      id: `custom-${Date.now()}`,
      label: '',
      obtained: 0,
      isFixed: false
    }
    setItems(prev => [...prev, newItem])
  }

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }

  const handleApply = () => {
    onSave(calculatedGrade)
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 px-2 text-xs font-bold text-violet-600 bg-violet-50 border-violet-200 hover:bg-violet-100 hover:text-violet-700 whitespace-nowrap">
          <Calculator className="w-3 h-3 mr-1" /> Calc Grade
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-sm w-[95%] rounded-xl flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Grade Calculator</DialogTitle>
          <DialogDescription>
            Enter the <strong>weightage you obtained</strong> for each component.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3 mt-2">
            
            {/* Header Row */}
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
              <span>Component</span>
              <span>Obtained Weightage</span>
            </div>

            {/* List Rows */}
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-1 duration-300">
                  
                  {/* Label Input */}
                  <div className="flex-1">
                    {item.isFixed ? (
                      <div className="h-9 flex items-center px-3 text-sm font-semibold text-slate-700 bg-slate-100 rounded-md border border-transparent">
                        {item.label}
                      </div>
                    ) : (
                      <Input 
                        className="h-9 text-sm font-medium border-dashed border-slate-300 focus:border-violet-400" 
                        placeholder="e.g. Project"
                        value={item.label}
                        onChange={(e) => updateLabel(item.id, e.target.value)}
                        autoFocus
                      />
                    )}
                  </div>

                  {/* Weightage Input */}
                  <div className="w-24 relative">
                    <Input 
                      type="number" 
                      className="h-9 text-center font-bold text-violet-700 bg-white border-violet-200 text-sm focus:ring-violet-500" 
                      placeholder="0"
                      // Display empty string if 0 for cleaner look on focus, but keeps math working
                      value={item.obtained > 0 ? item.obtained : ''} 
                      onChange={(e) => updateObtained(item.id, e.target.value)}
                    />
                  </div>

                  {/* Delete Button (Only for custom) */}
                  {!item.isFixed && (
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Custom Button */}
            <Button 
              onClick={addItem} 
              variant="ghost" 
              size="sm" 
              className="w-full mt-2 text-xs text-slate-500 hover:text-violet-600 border border-dashed border-slate-200 hover:border-violet-300 hover:bg-white"
            >
              <Plus className="w-3 h-3 mr-1" /> Add Other (Project, Lab, etc.)
            </Button>

          </div>
        </div>

        {/* Result Footer */}
        <div className="mt-2">
          <div className="flex items-center justify-between bg-violet-900 text-white p-4 rounded-xl shadow-lg relative overflow-hidden">
             <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
             
             <div>
               <div className="text-[10px] opacity-70 font-bold uppercase tracking-widest">Total Weightage</div>
               <div className="text-3xl font-black tracking-tight mt-0.5">{totalObtained}%</div>
             </div>
             
             <div className="text-right">
                <div className="text-[10px] opacity-70 font-bold uppercase tracking-widest mb-1">Grade</div>
                <div className="bg-white/10 px-4 py-1 rounded-lg backdrop-blur-sm border border-white/20 inline-block">
                  <span className="text-2xl font-bold">{calculatedGrade}</span>
                </div>
             </div>
          </div>

          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleApply} className="bg-violet-600 hover:bg-violet-700 w-full sm:w-auto">
              Apply Grade
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- 3. MAIN CALCULATOR VIEW ---

export function CalculatorView() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([])
  
  useEffect(() => {
    const defaults = DEFAULT_SUBJECTS.map((sub, idx) => ({
      id: idx,
      name: sub.name,
      credits: sub.credits,
      grade: "A",
      isCustom: false,
      excluded: false
    }))
    setSubjects(defaults)
  }, [])

  const [gpa, setGpa] = useState<number>(0)
  const [totalCredits, setTotalCredits] = useState<number>(0)

  useEffect(() => {
    let totalPoints = 0
    let creditsCount = 0

    subjects.forEach(sub => {
      if (!sub.excluded && sub.credits > 0) {
        const gradePoint = GRADE_POINTS[sub.grade] || 0
        totalPoints += (gradePoint * sub.credits)
        creditsCount += sub.credits
      }
    })

    setTotalCredits(creditsCount)
    setGpa(creditsCount > 0 ? parseFloat((totalPoints / creditsCount).toFixed(2)) : 0.0)
  }, [subjects])

  const updateField = (id: number, field: keyof SubjectRow, value: any) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const addRow = () => {
    setSubjects(prev => [
      ...prev, 
      { id: Date.now(), name: "", credits: 3, grade: "B", isCustom: true, excluded: false }
    ])
  }

  const removeRow = (id: number) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  const reset = () => {
    if(confirm("Reset all subjects to defaults?")) {
      const defaults = DEFAULT_SUBJECTS.map((sub, idx) => ({
        id: idx,
        name: sub.name,
        credits: sub.credits,
        grade: "A",
        isCustom: false,
        excluded: false
      }))
      setSubjects(defaults)
    }
  }

  const getGpaColor = (score: number) => {
    if (score >= 3.5) return "bg-emerald-50 border-emerald-200 text-emerald-900"
    if (score >= 3.0) return "bg-blue-50 border-blue-200 text-blue-900"
    if (score >= 2.0) return "bg-amber-50 border-amber-200 text-amber-900"
    return "bg-red-50 border-red-200 text-red-900"
  }

  return (
    <div className="space-y-6 pb-20">
      
      {/* GPA Card */}
      <Card className={`p-6 text-center border-2 shadow-sm transition-colors duration-500 ${getGpaColor(gpa)}`}>
        <div className="text-xs font-bold uppercase tracking-widest opacity-60">Cumulative GPA</div>
        <div className="text-6xl font-black my-2 tracking-tighter">{gpa}</div>
        <div className="flex justify-center gap-4 text-sm font-medium opacity-80">
          <span>Credits: {totalCredits}</span>
          <span>Subjects: {subjects.filter(s => !s.excluded).length}</span>
        </div>
      </Card>

      {/* Header Controls */}
      <div className="flex justify-between items-end px-1">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
             <GraduationCap className="w-5 h-5 text-violet-600" /> 
             Course List
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Uncheck box to exclude from GPA.
          </p>
        </div>
        <button onClick={reset} className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors">
            <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Table Headers */}
      <div className="grid grid-cols-[auto_1fr_auto_auto] gap-3 px-3 py-2 bg-slate-100 rounded-lg text-[10px] font-bold uppercase text-slate-500 tracking-wider">
        <div className="w-8 text-center">Excl</div>
        <div>Subject</div>
        <div className="w-20 text-center">Grade</div>
        <div className="w-16 text-center">Calc</div>
      </div>

      {/* Subject List */}
      <div className="space-y-2">
        {subjects.map((sub) => (
          <div key={sub.id} 
            className={`grid grid-cols-[auto_1fr_auto_auto] gap-3 items-center p-3 rounded-xl border transition-all duration-300 ${
              sub.excluded ? "bg-slate-50 border-slate-100 opacity-60" : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            
            {/* Exclude Checkbox */}
            <div className="flex flex-col items-center justify-center w-8">
              <input 
                type="checkbox" 
                checked={sub.excluded} 
                onChange={(e) => updateField(sub.id, 'excluded', e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer accent-violet-600"
              />
            </div>

            {/* Name & Credits */}
            <div className="min-w-0">
              {sub.isCustom ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input 
                    placeholder="Subject Name" 
                    className="h-8 text-sm flex-1 font-medium"
                    value={sub.name}
                    onChange={(e) => updateField(sub.id, "name", e.target.value)}
                  />
                  <Input 
                    type="number" 
                    className="h-8 w-16 text-center px-1 text-xs"
                    placeholder="Creds"
                    value={sub.credits}
                    onChange={(e) => updateField(sub.id, "credits", parseFloat(e.target.value) || 0)}
                  />
                </div>
              ) : (
                <>
                  <div className={`text-sm font-bold truncate ${sub.excluded ? "line-through text-slate-400" : "text-slate-800"}`}>
                    {sub.name}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {sub.credits} Credit Hours
                  </div>
                </>
              )}
            </div>

            {/* Grade Select */}
            <div className="w-20 relative">
               <select 
                  className={`w-full h-9 rounded-md border text-sm font-bold focus:outline-none focus:ring-2 focus:ring-violet-500 px-1 text-center appearance-none cursor-pointer ${
                    sub.excluded ? "bg-slate-100 text-slate-400" : "bg-white border-slate-200 text-slate-800"
                  }`}
                  value={sub.grade}
                  onChange={(e) => updateField(sub.id, "grade", e.target.value)}
                  disabled={sub.excluded}
               >
                  {Object.keys(GRADE_POINTS).map(g => (
                      <option key={g} value={g}>{g}</option>
                  ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center px-1 text-slate-400">
                  <ChevronDown className="h-3 w-3" />
               </div>
            </div>

            {/* Tools */}
            <div className="flex items-center justify-end w-16">
                {!sub.excluded && (
                  <GradeCalculatorModal 
                    subjectName={sub.name} 
                    onSave={(grade) => updateField(sub.id, 'grade', grade)}
                  />
                )}
                
                {sub.isCustom && (
                  <button 
                      onClick={() => removeRow(sub.id)}
                      className="w-8 h-8 ml-1 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors"
                  >
                      <Trash2 className="w-4 h-4" />
                  </button>
                )}
            </div>

          </div>
        ))}
      </div>

      {/* Add Button */}
      <Button 
        onClick={addRow} 
        variant="outline" 
        className="w-full h-12 border-dashed border-2 border-slate-300 text-slate-500 hover:text-violet-600 hover:border-violet-500 hover:bg-violet-50 font-medium"
      >
        <Plus className="w-4 h-4 mr-2" /> Add Custom Subject
      </Button>

    </div>
  )
}