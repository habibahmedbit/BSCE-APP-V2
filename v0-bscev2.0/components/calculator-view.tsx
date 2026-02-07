"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Plus, Trash2, RotateCcw, Calculator, 
  ChevronDown, GraduationCap, X,
  History, TrendingUp, Sparkles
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

const SPRING_2026_SUBJECTS = [
  { name: "Prog. Fundamentals (CS1002)", credits: 3 },
  { name: "Prog. Fundamentals - Lab (CL1002)", credits: 1 },
  { name: "Linear Circuit Analysis (EE1001)", credits: 3 },
  { name: "Linear Circuit Analysis - Lab (EL1001)", credits: 1 },
  { name: "Differential Equations (MT1006)", credits: 3 },
  { name: "Pakistan Studies (SS1015)", credits: 2 },
  { name: "Civics & Comm. Engagement (SS2043)", credits: 2 },
  { name: "Engineering Workshop (EL1006)", credits: 1 },
  { name: "Understanding Quran I, II (SS1021)", credits: 2 },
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
  isFixed: boolean
}

function GradeCalculatorModal({ 
  subjectName, 
  onSave 
}: { 
  subjectName: string, 
  onSave: (grade: string) => void 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [items, setItems] = useState<GradeItem[]>([
    { id: 'mid1', label: 'Midterm 1', obtained: 0, isFixed: true },
    { id: 'mid2', label: 'Midterm 2', obtained: 0, isFixed: true },
    { id: 'final', label: 'Final Exam', obtained: 0, isFixed: true },
    { id: 'assign', label: 'Assignments', obtained: 0, isFixed: true },
    { id: 'quiz', label: 'Quizzes', obtained: 0, isFixed: true },
  ])
  const [totalObtained, setTotalObtained] = useState(0)
  const [calculatedGrade, setCalculatedGrade] = useState("F")

  useEffect(() => {
    const sum = items.reduce((acc, item) => acc + (item.obtained || 0), 0)
    setTotalObtained(parseFloat(sum.toFixed(2)))
    setCalculatedGrade(getGradeFromPercentage(sum))
  }, [items])

  const updateObtained = (id: string, val: string) => {
    const num = parseFloat(val)
    const safeNum = isNaN(num) ? 0 : num
    setItems(prev => prev.map(item => item.id === id ? { ...item, obtained: safeNum } : item))
  }

  const updateLabel = (id: string, val: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, label: val } : item))
  }

  const addItem = () => {
    setItems(prev => [...prev, { id: `custom-${Date.now()}`, label: '', obtained: 0, isFixed: false }])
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
        <Button variant="outline" size="sm" className="h-9 px-3 text-xs font-bold text-violet-600 bg-violet-50 border-violet-200 hover:bg-violet-100 hover:text-violet-700 whitespace-nowrap shadow-sm">
          <Calculator className="w-2 h-3.5 mr-0" /> Calc Grade
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-sm w-[95%] rounded-2xl flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-violet-900">Grade Calculator</DialogTitle>
          <DialogDescription>
            Enter your obtained weightage for <strong>{subjectName}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3 mt-2">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
              <span>Component</span>
              <span>Weightage</span>
            </div>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-1 duration-300">
                  <div className="flex-1">
                    {item.isFixed ? (
                      <div className="h-10 flex items-center px-3 text-sm font-semibold text-slate-700 bg-white rounded-lg border border-slate-200 shadow-sm">
                        {item.label}
                      </div>
                    ) : (
                      <Input 
                        className="h-10 text-sm font-medium border-dashed border-slate-300 focus:border-violet-400 bg-white" 
                        placeholder="Label"
                        value={item.label}
                        onChange={(e) => updateLabel(item.id, e.target.value)}
                      />
                    )}
                  </div>
                  <div className="w-24 relative">
                    <Input 
                      type="number" 
                      className="h-10 text-center font-bold text-violet-700 bg-white border-violet-200 text-sm focus:ring-violet-500 shadow-sm" 
                      placeholder="0"
                      value={item.obtained > 0 ? item.obtained : ''} 
                      onChange={(e) => updateObtained(item.id, e.target.value)}
                    />
                  </div>
                  {!item.isFixed && (
                    <button onClick={() => removeItem(item.id)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Button onClick={addItem} variant="ghost" size="sm" className="w-full mt-2 text-xs text-slate-500 hover:text-violet-600 border border-dashed border-slate-200 hover:border-violet-300 hover:bg-white">
              <Plus className="w-3 h-3 mr-1" /> Add Component
            </Button>
          </div>
        </div>

        <div className="mt-2">
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-900 to-indigo-900 text-white p-4 rounded-xl shadow-lg relative overflow-hidden">
             <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
             <div>
               <div className="text-[10px] opacity-70 font-bold uppercase tracking-widest">Total Weightage</div>
               <div className="text-3xl font-black tracking-tight mt-0.5">{totalObtained}%</div>
             </div>
             <div className="text-right">
                <div className="text-[10px] opacity-70 font-bold uppercase tracking-widest mb-1">Grade</div>
                <div className="bg-white/10 px-4 py-1 rounded-lg backdrop-blur-sm border border-white/20 inline-block shadow-inner">
                  <span className="text-2xl font-bold">{calculatedGrade}</span>
                </div>
             </div>
          </div>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleApply} className="bg-violet-600 hover:bg-violet-700 w-full sm:w-auto shadow-lg shadow-violet-200">Apply Grade</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- 3. MAIN CALCULATOR VIEW ---

export function CalculatorView() {
  // Using strings for inputs so they can be empty placeholders
  const [prevCgpaInput, setPrevCgpaInput] = useState<string>("")
  const [prevCreditsInput, setPrevCreditsInput] = useState<string>("")
  
  const [subjects, setSubjects] = useState<SubjectRow[]>([])
  const [sgpa, setSgpa] = useState<number>(0)
  const [cgpa, setCgpa] = useState<number>(0)
  const [currentCredits, setCurrentCredits] = useState<number>(0)
  
  // Load Default Subjects
  useEffect(() => {
    const defaults = SPRING_2026_SUBJECTS.map((sub, idx) => ({
      id: idx,
      name: sub.name,
      credits: sub.credits,
      grade: "A", 
      isCustom: false,
      excluded: false
    }))
    setSubjects(defaults)
  }, [])

  // Calculation Logic
  useEffect(() => {
    // Parse inputs (treat empty as 0 for math)
    const prevCgpa = parseFloat(prevCgpaInput) || 0
    const prevCredits = parseFloat(prevCreditsInput) || 0

    let currentPoints = 0
    let currentCreditsCount = 0

    subjects.forEach(sub => {
      if (!sub.excluded && sub.credits > 0) {
        const gradePoint = GRADE_POINTS[sub.grade] || 0
        currentPoints += (gradePoint * sub.credits)
        currentCreditsCount += sub.credits
      }
    })

    // SGPA
    const calculatedSgpa = currentCreditsCount > 0 
      ? currentPoints / currentCreditsCount 
      : 0.0

    setCurrentCredits(currentCreditsCount)
    setSgpa(parseFloat(calculatedSgpa.toFixed(2)))

    // CGPA
    const totalQualityPoints = (prevCgpa * prevCredits) + currentPoints
    const totalCredits = prevCredits + currentCreditsCount

    const calculatedCgpa = totalCredits > 0
      ? totalQualityPoints / totalCredits
      : 0.0
      
    setCgpa(parseFloat(calculatedCgpa.toFixed(2)))

  }, [subjects, prevCgpaInput, prevCreditsInput])

  const updateField = (id: number, field: keyof SubjectRow, value: any) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const addRow = () => {
    setSubjects(prev => [...prev, { id: Date.now(), name: "", credits: 3, grade: "B", isCustom: true, excluded: false }])
  }

  const removeRow = (id: number) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  const reset = () => {
    if(confirm("Reset all subjects to defaults?")) {
      const defaults = SPRING_2026_SUBJECTS.map((sub, idx) => ({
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

  const getTheme = (score: number) => {
    if (score >= 3.5) return { bg: "bg-emerald-50", text: "text-emerald-900", border: "border-emerald-200", icon: "text-emerald-600", gradient: "from-emerald-50 to-teal-50" }
    if (score >= 3.0) return { bg: "bg-blue-50", text: "text-blue-900", border: "border-blue-200", icon: "text-blue-600", gradient: "from-blue-50 to-indigo-50" }
    if (score >= 2.0) return { bg: "bg-amber-50", text: "text-amber-900", border: "border-amber-200", icon: "text-amber-600", gradient: "from-amber-50 to-orange-50" }
    return { bg: "bg-red-50", text: "text-red-900", border: "border-red-200", icon: "text-red-600", gradient: "from-red-50 to-rose-50" }
  }

  const sgpaTheme = getTheme(sgpa)
  const cgpaTheme = getTheme(cgpa)

  return (
    <div className="space-y-8 pb-24 max-w-3xl mx-auto font-sans">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-2 pt-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
           <Sparkles className="w-5 h-5 text-violet-500 fill-violet-200" />
           Semester Planner
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Calculate your Semester GPA and project your Cumulative GPA based on your history.
        </p>
      </div>

      {/* CONTROL PANEL (History + Results) */}
      <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
        {/* Decorative Background Blob */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none opacity-60"></div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative">
          
          {/* LEFT: History Inputs */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <History className="w-4 h-4 text-violet-600" />
              <span>Previous History</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">CGPA</Label>
                <div className="relative">
                  <Input 
                    type="number" 
                    placeholder=""
                    value={prevCgpaInput}
                    onChange={(e) => setPrevCgpaInput(e.target.value)}
                    className="h-11 bg-slate-50 border-slate-200 focus:bg-white focus:ring-violet-200 font-bold text-slate-700"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Credits</Label>
                <div className="relative">
                  <Input 
                    type="number" 
                    placeholder="" 
                    value={prevCreditsInput}
                    onChange={(e) => setPrevCreditsInput(e.target.value)}
                    className="h-11 bg-slate-50 border-slate-200 focus:bg-white focus:ring-violet-200 font-bold text-slate-700"
                  />
                </div>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Enter stats from Fall 2025 (or previous sems) to enable CGPA projection.
            </p>
          </div>

          {/* RIGHT: Result Cards */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* SGPA Card */}
            <div className={`relative overflow-hidden rounded-2xl p-5 border ${sgpaTheme.border} bg-gradient-to-br ${sgpaTheme.gradient} transition-all duration-500`}>
              <div className="flex justify-between items-start">
                <div className="text-[11px] font-bold uppercase tracking-widest opacity-60 mix-blend-multiply text-slate-900">Spring 2026 SGPA</div>
                <GraduationCap className={`w-5 h-5 ${sgpaTheme.icon} opacity-50`} />
              </div>
              <div className={`text-5xl font-black mt-2 tracking-tighter ${sgpaTheme.text}`}>{sgpa}</div>
              <div className={`text-xs font-semibold mt-1 opacity-70 ${sgpaTheme.text}`}>
                 {currentCredits} Credit Hours
              </div>
            </div>

            {/* CGPA Card */}
            <div className={`relative overflow-hidden rounded-2xl p-5 border ${cgpaTheme.border} bg-gradient-to-br ${cgpaTheme.gradient} transition-all duration-500`}>
              <div className="flex justify-between items-start">
                <div className="text-[11px] font-bold uppercase tracking-widest opacity-60 mix-blend-multiply text-slate-900">Projected CGPA</div>
                <TrendingUp className={`w-5 h-5 ${cgpaTheme.icon} opacity-50`} />
              </div>
              <div className={`text-5xl font-black mt-2 tracking-tighter ${cgpaTheme.text}`}>
                {(prevCgpaInput && prevCreditsInput) ? cgpa : <span className="text-3xl opacity-30">---</span>}
              </div>
              <div className={`text-xs font-semibold mt-1 opacity-70 ${cgpaTheme.text}`}>
                {(prevCgpaInput && prevCreditsInput) 
                  ? `Total ${parseFloat(prevCreditsInput || '0') + currentCredits} Credits` 
                  : "Waiting for history..."}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* COURSE LIST SECTION */}
      <div className="space-y-4">
        
        {/* Controls */}
        <div className="flex justify-between items-end px-2">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                Current Courses
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200">Spring 2026</span>
            </h3>
          </div>
          <button onClick={reset} className="text-xs font-medium text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors px-2 py-1 rounded-md hover:bg-red-50">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Default
          </button>
        </div>

        {/* Header */}
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-2 bg-slate-100/50 rounded-lg text-[10px] font-bold uppercase text-slate-400 tracking-wider border border-slate-100">
          <div className="w-8 text-center">Inc</div>
          <div>Subject Details</div>
          <div className="w-24 text-center">Grade</div>
          <div className="w-20 text-center">Detail</div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {subjects.map((sub) => (
            <div key={sub.id} 
              className={`group grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center p-3 rounded-2xl border transition-all duration-300 ${
                sub.excluded 
                  ? "bg-slate-50 border-slate-100 opacity-50 grayscale" 
                  : "bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-violet-200"
              }`}
            >
              
              {/* Checkbox */}
              <div className="flex justify-center w-8">
                <input 
                  type="checkbox" 
                  checked={!sub.excluded} 
                  onChange={(e) => updateField(sub.id, 'excluded', !e.target.checked)}
                  className="w-5 h-5 rounded-md border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer accent-violet-600 bg-slate-50"
                />
              </div>

              {/* Name */}
              <div className="min-w-0">
                {sub.isCustom ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input 
                      placeholder="Subject Name" 
                      className="h-9 text-sm flex-1 font-medium bg-slate-50 border-transparent focus:bg-white focus:border-violet-200"
                      value={sub.name}
                      onChange={(e) => updateField(sub.id, "name", e.target.value)}
                    />
                    <Input 
                      type="number" 
                      className="h-9 w-20 text-center px-1 text-xs bg-slate-50 border-transparent focus:bg-white focus:border-violet-200"
                      placeholder="Cr."
                      value={sub.credits}
                      onChange={(e) => updateField(sub.id, "credits", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                ) : (
                  <>
                    <div className="text-sm font-bold text-slate-800 truncate leading-tight group-hover:text-violet-900 transition-colors">
                      {sub.name}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-2">
                       <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">{sub.credits} Cr</span>
                    </div>
                  </>
                )}
              </div>

              {/* Grade Select */}
              <div className="w-24 relative">
                 <select 
                    className={`w-full h-10 rounded-xl border-2 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-violet-100 px-3 text-center appearance-none cursor-pointer transition-all ${
                      sub.excluded 
                        ? "bg-slate-100 border-slate-200 text-slate-400" 
                        : "bg-white border-slate-100 text-slate-700 hover:border-violet-300"
                    }`}
                    value={sub.grade}
                    onChange={(e) => updateField(sub.id, "grade", e.target.value)}
                    disabled={sub.excluded}
                 >
                    {Object.keys(GRADE_POINTS).map(g => (
                        <option key={g} value={g}>{g}</option>
                    ))}
                 </select>
                 <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-slate-400">
                    <ChevronDown className="h-3 w-3" />
                 </div>
              </div>

              {/* Tools */}
              <div className="flex items-center justify-end w-20">
                  {!sub.excluded && (
                    <GradeCalculatorModal 
                      subjectName={sub.name} 
                      onSave={(grade) => updateField(sub.id, 'grade', grade)}
                    />
                  )}
                  
                  {sub.isCustom && (
                    <button 
                        onClick={() => removeRow(sub.id)}
                        className="w-8 h-8 ml-2 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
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
          className="w-full h-14 rounded-2xl border-dashed border-2 border-slate-200 text-slate-400 hover:text-violet-600 hover:border-violet-300 hover:bg-violet-50/50 font-bold transition-all"
        >
          <Plus className="w-5 h-5 mr-2" /> Add Custom Course
        </Button>

      </div>

    </div>
  )
}