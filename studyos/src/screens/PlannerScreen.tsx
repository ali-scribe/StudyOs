import { differenceInDays, isPast, parseISO, format, addDays } from 'date-fns';
import { 
  AlertCircle, 
  Bell, 
  BellOff, 
  Calendar as CalendarIcon, 
  Lightbulb, 
  CheckCircle2, 
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Timer,
  Coffee,
  Sparkles,
  Sunrise,
  Sun,
  Moon,
  Plus,
  Minus,
  BookOpen
} from 'lucide-react';
import React, { useMemo, useState, useEffect } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStore } from '../store';
import { cn, triggerHaptic } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function PlannerScreen() {
  const { state, setRemindersEnabled, addStudyTime } = useStore();
  const { modules, assessments, remindersEnabled, theme } = state;
  const isLight = theme === 'light';

  // --- POMODORO TIMER STATE ---
  const [pomodoroMode, setPomodoroMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [durations, setDurations] = useState({
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  });
  const [timeLeft, setTimeLeft] = useState(durations.work);
  const [timerActive, setTimerActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [cycles, setCycles] = useState(0);
  const [focusedModuleId, setFocusedModuleId] = useState<string>('general');

  // Filter out completed modules for the dropdown selector
  const studyModules = useMemo(() => {
    return modules.filter(m => m.status !== 'Completed');
  }, [modules]);

  // Find currently selected focused module details
  const focusedModule = useMemo(() => {
    if (focusedModuleId === 'general') return null;
    return modules.find(m => m.id === focusedModuleId) || null;
  }, [focusedModuleId, modules]);

  // Handle timer mode switches
  const handleModeChange = (mode: 'work' | 'shortBreak' | 'longBreak') => {
    triggerHaptic('medium');
    setPomodoroMode(mode);
    setTimerActive(false);
    setTimeLeft(durations[mode]);
  };

  // Adjust duration by +/- 1 minute
  const adjustDuration = (amount: number) => {
    triggerHaptic('light');
    const nextVal = Math.max(60, durations[pomodoroMode] + amount * 60);
    setDurations(prev => ({
      ...prev,
      [pomodoroMode]: nextVal
    }));
    if (!timerActive) {
      setTimeLeft(nextVal);
    }
  };

  // Play a beautiful, dual-tone sine-wave chime using the browser Web Audio API
  const playBeep = () => {
    if (isMuted) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const audioCtx = new AudioCtxClass();
      
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, audioCtx.currentTime + 0.15); // A5
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.7);
      
      osc1.start();
      osc2.start();
      
      osc1.stop(audioCtx.currentTime + 0.7);
      osc2.stop(audioCtx.currentTime + 0.7);
    } catch (e) {
      console.warn('Audio feedback blocked or unsupported:', e);
    }
  };

  // Count down timer tick
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      playBeep();
      triggerHaptic('success');
      
      if (pomodoroMode === 'work') {
        const nextCycles = cycles + 1;
        setCycles(nextCycles);
        // Log the studied hours to the history
        addStudyTime(durations.work / 3600);
        // Take a long break every 4 cycles, else short break
        const nextMode = nextCycles % 4 === 0 ? 'longBreak' : 'shortBreak';
        setPomodoroMode(nextMode);
        setTimeLeft(durations[nextMode]);
        
        if (remindersEnabled && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('Study interval complete!', {
            body: `Excellent job! Take a well-deserved ${nextMode === 'longBreak' ? '15-minute long' : '5-minute short'} break.`,
            icon: '/favicon.ico'
          });
        }
      } else {
        setPomodoroMode('work');
        setTimeLeft(durations.work);
        
        if (remindersEnabled && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('Break over!', {
            body: 'Ready to dive back into focus? Let\'s go!',
            icon: '/favicon.ico'
          });
        }
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, pomodoroMode, durations, cycles, remindersEnabled]);

  // Calculate circular SVG progress properties
  const size = 120;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const totalDuration = durations[pomodoroMode];
  const percentage = (timeLeft / totalDuration) * 100;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // --- SMART PLAN GENERATION LOGIC ---
  const plan = useMemo(() => {
    const upcoming = assessments
      .filter(a => !isPast(parseISO(a.dueDate)))
      .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());

    if (upcoming.length === 0) return null;

    const nextAss = upcoming[0];
    const daysLeft = differenceInDays(parseISO(nextAss.dueDate), new Date());
    
    const related = nextAss.relatedModuleIds.map(id => modules.find(m => m.id === id)).filter(Boolean);
    const pending = related.filter(m => m?.status !== 'Completed');

    let recommendation = '';
    let dailyTarget = 0;

    if (pending.length === 0) {
      recommendation = `You're fully prepared for ${nextAss.title}! Review key summaries or start looking ahead at advanced resources.`;
    } else {
      if (daysLeft <= 0) {
        recommendation = `${nextAss.title} is due today! Focus instantly on completing ${pending[0]?.subject} Module ${pending[0]?.moduleNumber}.`;
      } else {
        dailyTarget = Math.ceil(pending.length / daysLeft);
        recommendation = `${nextAss.title} is in ${daysLeft} days. You still have ${pending.length} pending modules. We recommend covering ~${dailyTarget} module${dailyTarget > 1 ? 's' : ''}/day to finish with confidence.`;
      }
    }

    // Generate day-by-day suggested roadmap
    const dailyPlan = [];
    let pendingIdx = 0;
    for (let i = 0; i < Math.min(daysLeft, 4); i++) {
      const date = addDays(new Date(), i);
      const planForDay = [];
      for (let j = 0; j < dailyTarget; j++) {
        if (pendingIdx < pending.length) {
          planForDay.push(pending[pendingIdx]);
          pendingIdx++;
        }
      }
      dailyPlan.push({ date, modulesToStudy: planForDay, isDeadline: i === daysLeft });
    }
    
    // Ensure actual deadline day card is included
    if (daysLeft >= 4) {
      dailyPlan.push({ date: parseISO(nextAss.dueDate), modulesToStudy: [], isDeadline: true, deadlineTitle: nextAss.title });
    }

    return {
      nextAss,
      daysLeft,
      recommendation,
      dailyPlan
    };
  }, [assessments, modules]);

  return (
    <div className="pb-24">
      <ScreenHeader 
        title="Study Planner" 
        subtitle="Your adaptive daily schedule" 
        action={
          <button 
            onClick={() => setRemindersEnabled(!remindersEnabled)}
            className={cn(
              "p-2 rounded-full transition-colors border",
              remindersEnabled 
                ? (isLight ? "bg-primary-100 text-primary-700 border-primary-200" : "bg-primary-500/20 text-primary-400 border-primary-500/30") 
                : (isLight ? "bg-neutral-100 text-neutral-400 border-neutral-200" : "bg-neutral-800 text-neutral-500 border-neutral-700")
            )}
            title={remindersEnabled ? "Mute reminders" : "Enable reminders"}
          >
            {remindersEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </button>
        }
      />

      <div className="px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* --- LEFT HAND COLUMNS: POMODORO & RECOMMENDATIONS (col-span-5) --- */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Pomodoro Timer Hub */}
            <div className={cn(
              "border rounded-3xl p-5 shadow-sm transition-all duration-300",
              isLight ? "bg-white border-neutral-200" : "bg-neutral-900 border-neutral-800"
            )}>
              <div className="flex items-center gap-2 mb-4">
                <Timer className={cn("w-5 h-5", isLight ? "text-primary-600" : "text-primary-400")} />
                <h2 className={cn("text-xs font-bold uppercase tracking-widest", isLight ? "text-neutral-800" : "text-neutral-300")}>
                  Pomodoro Focus Hub
                </h2>
                <div className={cn(
                  "ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full",
                  isLight ? "bg-neutral-100 text-neutral-600" : "bg-neutral-800 text-neutral-400"
                )}>
                  Cycles: {cycles}
                </div>
              </div>

              {/* Mode Selection Toggles */}
              <div className={cn(
                "flex p-1 rounded-xl mb-5 border transition-all",
                isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-950 border-neutral-800"
              )}>
                <button
                  onClick={() => handleModeChange('work')}
                  className={cn(
                    "flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all",
                    pomodoroMode === 'work'
                      ? (isLight ? "bg-white text-primary-700 shadow-xs" : "bg-neutral-800 text-white shadow")
                      : (isLight ? "text-neutral-500 hover:text-neutral-700" : "text-neutral-400 hover:text-neutral-200")
                  )}
                >
                  Study (25m)
                </button>
                <button
                  onClick={() => handleModeChange('shortBreak')}
                  className={cn(
                    "flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all",
                    pomodoroMode === 'shortBreak'
                      ? (isLight ? "bg-white text-emerald-700 shadow-xs" : "bg-neutral-800 text-white shadow")
                      : (isLight ? "text-neutral-500 hover:text-neutral-700" : "text-neutral-400 hover:text-neutral-200")
                  )}
                >
                  Short Break
                </button>
                <button
                  onClick={() => handleModeChange('longBreak')}
                  className={cn(
                    "flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all",
                    pomodoroMode === 'longBreak'
                      ? (isLight ? "bg-white text-amber-700 shadow-xs" : "bg-neutral-800 text-white shadow")
                      : (isLight ? "text-neutral-500 hover:text-neutral-700" : "text-neutral-400 hover:text-neutral-200")
                  )}
                >
                  Long Break
                </button>
              </div>

              {/* Circular Ring Timer Display & Adjusters Grid */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-4">
                
                {/* SVG Timer Ring */}
                <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
                  <svg className="transform -rotate-90" width={size} height={size}>
                    {/* Background track */}
                    <circle
                      className={cn(isLight ? "text-neutral-200" : "text-neutral-800")}
                      strokeWidth={strokeWidth}
                      stroke="currentColor"
                      fill="transparent"
                      r={radius}
                      cx={size / 2}
                      cy={size / 2}
                    />
                    {/* Progress stroke */}
                    <circle
                      className={cn(
                        pomodoroMode === 'work' 
                          ? (isLight ? "text-primary-600" : "text-primary-500") 
                          : pomodoroMode === 'shortBreak' 
                          ? (isLight ? "text-emerald-600" : "text-emerald-500") 
                          : (isLight ? "text-amber-600" : "text-amber-500"),
                        "transition-all duration-300 ease-out"
                      )}
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r={radius}
                      cx={size / 2}
                      cy={size / 2}
                    />
                  </svg>

                  {/* Centered Timer text floating purely in the middle */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={cn(
                      "text-2xl font-bold font-mono tracking-tight select-none transition-colors duration-300",
                      isLight ? "text-neutral-900" : "text-white"
                    )}>
                      {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:
                      {(timeLeft % 60).toString().padStart(2, '0')}
                    </span>
                    <span className={cn(
                      "text-[10px] font-semibold uppercase tracking-wider mt-0.5 select-none transition-colors duration-300",
                      pomodoroMode === 'work' 
                        ? (isLight ? "text-primary-600" : "text-primary-400") 
                        : pomodoroMode === 'shortBreak' 
                        ? (isLight ? "text-emerald-600" : "text-emerald-400") 
                        : (isLight ? "text-amber-600" : "text-amber-400")
                    )}>
                      {pomodoroMode === 'work' ? 'Study' : 'Break'}
                    </span>
                  </div>
                </div>

                {/* Micro Adjusters & Media Controls */}
                <div className="flex flex-col gap-3 min-w-[140px] w-full sm:w-auto">
                  
                  {/* Plus/Minus Adjusters */}
                  <div className="flex items-center justify-between border rounded-xl p-1 gap-1 isLight bg-neutral-50/50 border-neutral-200/60 dark:bg-neutral-950/20 dark:border-neutral-800">
                    <button 
                      onClick={() => adjustDuration(-1)}
                      className={cn(
                        "p-1.5 rounded-lg transition-all",
                        isLight ? "hover:bg-neutral-200/50 text-neutral-600" : "hover:bg-neutral-800 text-neutral-400"
                      )}
                      title="Subtract 1 minute"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 px-1">
                      Adjust
                    </span>
                    <button 
                      onClick={() => adjustDuration(1)}
                      className={cn(
                        "p-1.5 rounded-lg transition-all",
                        isLight ? "hover:bg-neutral-200/50 text-neutral-600" : "hover:bg-neutral-800 text-neutral-400"
                      )}
                      title="Add 1 minute"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Primary controls */}
                  <div className="flex items-center gap-2 justify-center">
                    <button
                      onClick={() => {
                        setTimerActive(!timerActive);
                        triggerHaptic('medium');
                      }}
                      className={cn(
                        "flex-1 py-2 rounded-xl text-white font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs",
                        timerActive 
                          ? "bg-neutral-600 hover:bg-neutral-700 active:bg-neutral-800"
                          : (pomodoroMode === 'work' 
                              ? "bg-primary-600 hover:bg-primary-700 active:bg-primary-800" 
                              : pomodoroMode === 'shortBreak' 
                                ? "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800" 
                                : "bg-amber-600 hover:bg-amber-700 active:bg-amber-800")
                      )}
                    >
                      {timerActive ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" /> Start
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setTimerActive(false);
                        setTimeLeft(durations[pomodoroMode]);
                        triggerHaptic('light');
                      }}
                      className={cn(
                        "p-2 rounded-xl border transition-colors",
                        isLight ? "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50" : "bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700"
                      )}
                      title="Reset countdown"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        setIsMuted(!isMuted);
                        triggerHaptic('light');
                      }}
                      className={cn(
                        "p-2 rounded-xl border transition-colors",
                        isLight ? "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50" : "bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700"
                      )}
                      title={isMuted ? "Unmute chime" : "Mute chime"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Module Study Association */}
              <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                <label className={cn("block text-[10px] font-extrabold uppercase tracking-widest mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>
                  Study Goal Connection
                </label>
                <select
                  value={focusedModuleId}
                  onChange={(e) => setFocusedModuleId(e.target.value)}
                  className={cn(
                    "w-full text-xs font-semibold py-2 px-3 rounded-xl border focus:outline-none transition-colors",
                    isLight ? "bg-neutral-50 border-neutral-200 text-neutral-800 focus:border-primary-500" : "bg-neutral-800 border-neutral-700 text-neutral-200 focus:border-primary-500"
                  )}
                >
                  <option value="general">General Focus Session</option>
                  {studyModules.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.subject} - Module {m.moduleNumber}
                    </option>
                  ))}
                </select>
                {focusedModule && (
                  <div className="mt-2 text-[11px] leading-relaxed text-neutral-400 flex items-start gap-1.5 italic">
                    <BookOpen className="w-3.5 h-3.5 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span>
                      Targeting: <strong className={isLight ? "text-neutral-700" : "text-neutral-200"}>{focusedModule.title}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* AI Recommendation Card */}
            {plan && (
              <div className={cn(
                "border rounded-3xl p-5 relative overflow-hidden transition-all duration-300 shadow-xs",
                isLight ? "bg-primary-50 border-primary-100" : "bg-primary-900/20 border-primary-500/30"
              )}>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Lightbulb className={cn("w-20 h-20", isLight ? "text-primary-600" : "text-primary-400")} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Lightbulb className={cn("w-4 h-4", isLight ? "text-primary-600" : "text-primary-400")} />
                    <h2 className={cn("text-xs font-extrabold uppercase tracking-widest", isLight ? "text-primary-700" : "text-primary-300")}>
                      Smart Recommendation
                    </h2>
                  </div>
                  <p className={cn("text-sm leading-relaxed font-semibold transition-colors", isLight ? "text-primary-900" : "text-primary-100")}>
                    {plan.recommendation}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* --- RIGHT HAND COLUMNS: SUGGESTED TIMELINE/SCHEDULE SCHEDULE (col-span-7) --- */}
          <div className="lg:col-span-7 space-y-4">
            {plan ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={cn("text-sm font-extrabold uppercase tracking-widest transition-colors", isLight ? "text-neutral-500" : "text-neutral-400")}>
                    Suggested Schedule
                  </h3>
                  <span className={cn(
                    "text-[10px] font-semibold flex items-center gap-1 px-2 py-0.5 rounded-full border",
                    isLight ? "bg-neutral-50 text-neutral-500 border-neutral-200" : "bg-neutral-800/40 text-neutral-400 border-neutral-800"
                  )}>
                    <Sparkles className="w-3 h-3 text-amber-500" /> Auto-Generated
                  </span>
                </div>

                <div className={cn(
                  "relative border-l-2 ml-4 pl-6 space-y-8 transition-colors", 
                  isLight ? "border-neutral-200" : "border-neutral-800"
                )}>
                  {plan.dailyPlan.map((day, idx) => {
                    const hasModules = day.modulesToStudy.length > 0;
                    
                    return (
                      <div key={idx} className="relative">
                        {/* Timeline node */}
                        <div className={cn(
                          "absolute -left-[31px] w-4 h-4 rounded-full border-4 transition-all duration-300",
                          isLight ? "border-white" : "border-neutral-950",
                          idx === 0 
                            ? (isLight ? "bg-primary-600" : "bg-primary-500") 
                            : day.isDeadline ? "bg-red-500" : (isLight ? "bg-neutral-300" : "bg-neutral-700")
                        )} />
                        
                        <div className="mb-3 flex items-baseline gap-2">
                          <h4 className={cn("text-base font-bold transition-colors", idx === 0 ? (isLight ? "text-neutral-900" : "text-white") : (isLight ? "text-neutral-800" : "text-neutral-300"))}>
                            {idx === 0 ? 'Today' : format(day.date, 'EEEE')}
                          </h4>
                          <span className="text-xs text-neutral-500 font-medium">{format(day.date, 'MMM d')}</span>
                        </div>

                        {/* Deadline banner if applicable */}
                        {day.isDeadline && day.deadlineTitle && (
                          <div className={cn(
                            "text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2 border transition-all mb-3 shadow-xs",
                            isLight ? "bg-red-50 border-red-100 text-red-700" : "bg-red-500/10 border-red-500/20 text-red-400"
                          )}>
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            Target Deadline: {day.deadlineTitle}
                          </div>
                        )}

                        {/* Interactive daily blocks */}
                        {hasModules ? (
                          <div className="space-y-3">
                            {day.modulesToStudy.map((m: any, subIdx: number) => {
                              // Assign modules dynamically to structural focus slots
                              const isSlot1 = subIdx === 0;
                              const isSlot2 = subIdx === 1;
                              const isSlot3 = subIdx >= 2;

                              return (
                                <div 
                                  key={m.id} 
                                  className={cn(
                                    "border rounded-2xl p-4 transition-all duration-300 shadow-2xs",
                                    isLight ? "bg-white border-neutral-200" : "bg-neutral-900 border-neutral-800"
                                  )}
                                >
                                  {/* Slot Time Header */}
                                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-neutral-100 dark:border-neutral-800/50">
                                    {isSlot1 && <Sunrise className="w-3.5 h-3.5 text-orange-500" />}
                                    {isSlot2 && <Sun className="w-3.5 h-3.5 text-yellow-500" />}
                                    {isSlot3 && <Moon className="w-3.5 h-3.5 text-indigo-400" />}
                                    
                                    <span className={cn(
                                      "text-[10px] font-extrabold uppercase tracking-wider",
                                      isLight ? "text-neutral-600" : "text-neutral-400"
                                    )}>
                                      {isSlot1 && "Morning Slot (9:00 AM - 11:30 AM)"}
                                      {isSlot2 && "Afternoon Slot (2:00 PM - 4:30 PM)"}
                                      {isSlot3 && "Evening Slot (6:30 PM - 8:30 PM)"}
                                    </span>

                                    <span className={cn(
                                      "ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full",
                                      isLight ? "bg-primary-50 text-primary-700" : "bg-primary-950/40 text-primary-400"
                                    )}>
                                      {isSlot1 ? "2 Pomodoros Recommended" : "1 Pomodoro Recommended"}
                                    </span>
                                  </div>

                                  {/* Module detail clickable link */}
                                  <Link 
                                    to="/modules"
                                    className="flex items-center justify-between group"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className={cn("text-[10px] font-bold mb-0.5", isLight ? "text-primary-600" : "text-primary-400")}>
                                        {m.subject}
                                      </div>
                                      <div className={cn("text-xs font-semibold truncate group-hover:underline", isLight ? "text-neutral-900" : "text-white")}>
                                        Module {m.moduleNumber}: {m.title}
                                      </div>
                                      <p className="text-[10px] text-neutral-500 truncate mt-0.5">
                                        {isSlot1 && "Focus heavily on reading the main text and summarizing formulas."}
                                        {isSlot2 && "Review practice calculations or complete drive assignments."}
                                        {isSlot3 && "Complete pending concepts and self-review cards."}
                                      </p>
                                    </div>
                                    <ChevronRight className={cn(
                                      "w-4 h-4 transition-transform group-hover:translate-x-0.5 flex-shrink-0 ml-2",
                                      isLight ? "text-neutral-300" : "text-neutral-600"
                                    )} />
                                  </Link>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          !day.isDeadline && (
                            <div className={cn(
                              "border border-dashed rounded-2xl p-4 flex items-center gap-3 transition-colors",
                              isLight ? "bg-neutral-50 border-neutral-200" : "bg-neutral-900/40 border-neutral-800/80"
                            )}>
                              <Coffee className="w-5 h-5 text-neutral-400 flex-shrink-0" />
                              <div className="text-xs">
                                <div className={cn("font-semibold", isLight ? "text-neutral-800" : "text-neutral-300")}>
                                  Rest & Consolidate Day
                                </div>
                                <div className="text-neutral-500">
                                  No modules scheduled. Catch up on resources or recharge to avoid burnout!
                                </div>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed rounded-3xl transition-colors">
                <CalendarIcon className={cn("w-12 h-12 mx-auto mb-4 transition-colors", isLight ? "text-neutral-300" : "text-neutral-700")} />
                <h3 className={cn("text-lg font-medium mb-2 transition-colors", isLight ? "text-neutral-900" : "text-white")}>No upcoming assessments</h3>
                <p className="text-sm text-neutral-400">You're completely clear! Relax or review past material.</p>
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}
