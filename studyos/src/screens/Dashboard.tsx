import { differenceInDays, isPast, parseISO } from 'date-fns';
import { ArrowRight, Calendar, CheckCircle2, Clock, Sun, Moon, Settings2, RotateCcw, Flame } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProgressRing } from '../components/ProgressRing';
import { useStore } from '../store';
import { cn, triggerHaptic } from '../lib/utils';
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { state, setTheme, resetToDefaults, triggerCelebration, addStudyTime } = useStore();
  const { modules, assessments, theme } = state;
  const isLight = theme === 'light';

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const totalModules = modules.length;
  const completedModules = modules.filter(m => m.status === 'Completed').length;
  const progressPercent = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  // Filter future assessments, sort by date
  const upcomingAssessments = assessments
    .filter(a => !isPast(parseISO(a.dueDate)))
    .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());

  const nextAssessment = upcomingAssessments.length > 0 ? upcomingAssessments[0] : null;
  const daysUntilNext = nextAssessment ? differenceInDays(parseISO(nextAssessment.dueDate), new Date()) : 0;

  // Derive "Today's Focus" based on next assessment
  let todaysFocus = 'Keep up the good work! All caught up for now.';
  if (nextAssessment) {
    const related = nextAssessment.relatedModuleIds.map(id => modules.find(m => m.id === id)).filter(Boolean);
    const pendingRelated = related.filter(m => m && m.status !== 'Completed');
    if (pendingRelated.length > 0) {
      todaysFocus = `Cover ${pendingRelated[0]?.subject} Module ${pendingRelated[0]?.moduleNumber} before ${nextAssessment.title}.`;
    } else {
      todaysFocus = `Review required concepts for ${nextAssessment.title}.`;
    }
  }

  const handleResetData = () => {
    if (confirm("Are you sure you want to reset all progress to defaults? This will erase your custom added resources.")) {
      resetToDefaults();
      triggerCelebration("Database successfully reset to standard semester structure! 🔄");
    }
  };

  // Prepare chart data from study history
  const chartData = (state.studyHistory || []).map(session => {
    let dayLabel = '';
    try {
      const parsedDate = parseISO(session.date + 'T00:00:00');
      dayLabel = parsedDate.toLocaleDateString(undefined, { weekday: 'short' });
    } catch {
      dayLabel = session.date;
    }
    return {
      ...session,
      dayLabel,
    };
  });

  const totalWeeklyHours = chartData.reduce((acc, curr) => acc + curr.hours, 0);
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySession = chartData.find(d => d.date === todayStr);
  const todayHours = todaySession ? todaySession.hours : 0;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={cn(
          "p-2.5 rounded-2xl border text-xs shadow-xl backdrop-blur-md transition-colors duration-300",
          isLight ? "bg-white/95 border-neutral-200 text-neutral-800 shadow-neutral-200/50" : "bg-neutral-900/95 border-neutral-800 text-white shadow-black/50"
        )}>
          <p className="font-bold text-[10px] text-neutral-400 uppercase tracking-wider mb-0.5">
            {payload[0].payload.date}
          </p>
          <p className={cn(
            "text-xs font-semibold mt-0.5",
            isLight ? "text-primary-600" : "text-primary-400"
          )}>
            Studied: <span className="font-bold text-sm">{payload[0].value.toFixed(1)} hrs</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="pb-24">
      {/* Top Header with left-aligned settings button & dropdown */}
      <div className="flex items-center justify-between py-6 px-4 relative">
        <div className="flex items-center gap-3">
          {/* Settings Button */}
          <div className="relative">
            <button 
              type="button"
              onClick={() => {
                setIsSettingsOpen(!isSettingsOpen);
                triggerHaptic('light');
              }}
              className={cn(
                "p-2 rounded-full transition-all duration-300 border shadow-sm outline-none",
                isSettingsOpen
                  ? (isLight ? "bg-neutral-200 text-neutral-800 border-neutral-300" : "bg-neutral-850 text-neutral-100 border-neutral-700")
                  : (isLight ? "bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800")
              )}
              title="Settings"
            >
              <Settings2 className="w-5 h-5" />
            </button>

            {/* Elegant Settings Dropdown Menu */}
            {isSettingsOpen && (
              <>
                {/* Backdrop Click Handler */}
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => {
                    setIsSettingsOpen(false);
                    triggerHaptic('light');
                  }}
                />
                <div className={cn(
                  "absolute left-0 mt-2 w-56 rounded-2xl border p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200",
                  isLight 
                    ? "bg-white/95 border-neutral-200 text-neutral-900 shadow-neutral-200/50" 
                    : "bg-neutral-900/95 border-neutral-800 text-neutral-100 shadow-black/50"
                )}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Theme</span>
                      <div className={cn(
                        "flex p-0.5 rounded-lg border",
                        isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-950 border-neutral-800"
                      )}>
                        <button
                          type="button"
                          onClick={() => {
                            setTheme?.('light');
                            triggerHaptic('medium');
                          }}
                          className={cn(
                            "p-1 rounded flex items-center justify-center transition-all duration-200",
                            isLight ? "bg-white text-primary-600 shadow-sm" : "text-neutral-500 hover:text-neutral-300"
                          )}
                          title="Light Mode"
                        >
                          <Sun className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTheme?.('dark');
                            triggerHaptic('medium');
                          }}
                          className={cn(
                            "p-1 rounded flex items-center justify-center transition-all duration-200",
                            !isLight ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-600 hover:text-neutral-900"
                          )}
                          title="Dark Mode"
                        >
                          <Moon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className={cn("h-px w-full", isLight ? "bg-neutral-100" : "bg-neutral-800")} />

                    <div>
                      <div className="flex flex-col mb-2">
                        <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Progression</span>
                        <span className="text-[10px] text-neutral-500 leading-tight">Reset syllabus to defaults</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          triggerHaptic('warning');
                          handleResetData();
                        }}
                        className={cn(
                          "w-full py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors duration-200",
                          isLight 
                            ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100" 
                            : "bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
                        )}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Database
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div>
            <h1 className={cn(
              "text-2xl font-semibold tracking-tight transition-colors duration-300",
              isLight ? "text-neutral-950" : "text-white"
            )}>
              Dashboard
            </h1>
            <p className={cn(
              "text-sm transition-colors duration-300",
              isLight ? "text-neutral-500" : "text-neutral-400"
            )}>
              Your semester at a glance
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Semester Progress */}
        <div className={cn(
          "rounded-3xl p-6 border flex items-center justify-between transition-all duration-300",
          isLight ? "bg-white border-neutral-200 shadow-sm" : "bg-neutral-900 border-neutral-800"
        )}>
          <div>
            <h2 className={cn(
              "text-lg font-medium transition-colors duration-300 mb-1",
              isLight ? "text-neutral-900" : "text-white"
            )}>
              Semester Progress
            </h2>
            <p className={cn(
              "text-sm mb-4 transition-colors duration-300",
              isLight ? "text-neutral-500" : "text-neutral-400"
            )}>
              You're doing great. Keep it up.
            </p>
            <div className="flex gap-4">
              <div className="text-center">
                <div className={cn(
                  "text-xl font-bold transition-colors duration-300",
                  isLight ? "text-emerald-600" : "text-emerald-400"
                )}>
                  {completedModules}
                </div>
                <div className={cn(
                  "text-xs font-bold transition-colors duration-300",
                  isLight ? "text-neutral-900" : "text-neutral-100"
                )}>Done</div>
              </div>
              <div className="text-center">
                <div className={cn(
                  "text-xl font-bold transition-colors duration-300",
                  isLight ? "text-orange-600" : "text-orange-400"
                )}>
                  {totalModules - completedModules}
                </div>
                <div className={cn(
                  "text-xs font-bold transition-colors duration-300",
                  isLight ? "text-neutral-900" : "text-neutral-100"
                )}>Left</div>
              </div>
            </div>
          </div>
          <ProgressRing progress={progressPercent} size={100} strokeWidth={8}>
            <span className={cn(
              "text-2xl font-bold transition-colors duration-300",
              isLight ? "text-primary-600" : "text-white"
            )}>
              {progressPercent}%
            </span>
          </ProgressRing>
        </div>

        {/* Today's Focus */}
        <div className={cn(
          "rounded-2xl p-5 border transition-all duration-300",
          isLight ? "bg-primary-50/70 border-primary-200" : "bg-primary-900/30 border-primary-500/20"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className={cn(
              "w-5 h-5",
              isLight ? "text-primary-600" : "text-primary-400"
            )} />
            <h3 className={cn(
              "text-sm font-medium transition-colors duration-300",
              isLight ? "text-primary-800" : "text-primary-100"
            )}>
              Today's Focus
            </h3>
          </div>
          <p className={cn(
            "text-sm leading-relaxed transition-colors duration-300",
            isLight ? "text-primary-700/90" : "text-primary-200/90"
          )}>
            {todaysFocus}
          </p>
        </div>

        {/* Study Activity Bar Chart */}
        <div className={cn(
          "rounded-3xl p-6 border transition-all duration-300",
          isLight ? "bg-white border-neutral-200 shadow-sm" : "bg-neutral-900 border-neutral-800"
        )}>
          {/* Header area with core summary stat */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className={cn(
                "text-lg font-semibold tracking-tight transition-colors duration-300 mb-0.5",
                isLight ? "text-neutral-900" : "text-white"
              )}>
                Study Activity
              </h2>
              <p className={cn(
                "text-xs transition-colors duration-300",
                isLight ? "text-neutral-500" : "text-neutral-400"
              )}>
                Weekly review of total focus hours
              </p>
            </div>

            {/* Display metrics directly in the header */}
            <div className="flex items-center gap-4">
              <div className={cn(
                "px-3.5 py-2 rounded-2xl border flex flex-col items-start transition-all duration-300",
                isLight ? "bg-neutral-50 border-neutral-100" : "bg-neutral-950/40 border-neutral-850"
              )}>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none mb-1">
                  This Week
                </span>
                <span className={cn(
                  "text-lg font-black tracking-tight leading-none",
                  isLight ? "text-neutral-900" : "text-white"
                )}>
                  {totalWeeklyHours.toFixed(1)}<span className="text-xs font-normal text-neutral-400 ml-0.5">hrs</span>
                </span>
              </div>

              <div className={cn(
                "px-3.5 py-2 rounded-2xl border flex flex-col items-start transition-all duration-300",
                isLight ? "bg-primary-50/50 border-primary-100" : "bg-primary-950/20 border-primary-950/50"
              )}>
                <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest leading-none mb-1">
                  Today
                </span>
                <span className={cn(
                  "text-lg font-black tracking-tight leading-none flex items-center gap-1",
                  isLight ? "text-primary-600" : "text-primary-400"
                )}>
                  {todayHours.toFixed(1)}<span className="text-xs font-normal opacity-70">hrs</span>
                  {todayHours >= 2.0 && <Flame className="w-4.5 h-4.5 text-orange-500 animate-pulse fill-orange-500" />}
                </span>
              </div>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="h-48 w-full -ml-4 pr-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isLight ? "#0284c7" : "#0ea5e9"} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={isLight ? "#0ea5e9" : "#0284c7"} stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isLight ? "#f3f4f6" : "#1f2937"} />
                <XAxis 
                  dataKey="dayLabel" 
                  stroke={isLight ? "#9ca3af" : "#4b5563"} 
                  fontSize={10} 
                  fontWeight={600}
                  tickLine={false} 
                  axisLine={false} 
                  dy={8}
                />
                <YAxis 
                  stroke={isLight ? "#9ca3af" : "#4b5563"} 
                  fontSize={10} 
                  fontWeight={600}
                  tickLine={false} 
                  axisLine={false} 
                  unit="h"
                  dx={-4}
                />
                <Tooltip 
                  content={<CustomTooltip />}
                  cursor={{ fill: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)' }}
                />
                <Bar 
                  dataKey="hours" 
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                >
                  {chartData.map((entry, index) => {
                    const isToday = entry.date === todayStr;
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={isToday 
                          ? (isLight ? '#0369a1' : '#38bdf8') 
                          : 'url(#barGrad)'
                        } 
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Improved Logging Controls positioned at the end (bottom) of the card */}
          <div className={cn(
            "mt-6 pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors duration-300",
            isLight ? "border-neutral-100" : "border-neutral-800"
          )}>
            <div className="flex items-center gap-2.5">
              <div className={cn(
                "w-2.5 h-2.5 rounded-full",
                todayHours > 0 ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"
              )} />
              <span className={cn(
                "text-xs font-medium transition-colors duration-300",
                isLight ? "text-neutral-600" : "text-neutral-400"
              )}>
                {todayHours > 0 
                  ? `Keep going! You studied ${todayHours.toFixed(1)} hrs today.`
                  : "No study activity recorded today yet."}
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  addStudyTime(0.5);
                  triggerHaptic('success');
                  triggerCelebration("0.5 Hours added directly to your study records! 📝");
                }}
                className={cn(
                  "flex-1 sm:flex-none px-4 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 active:scale-95 hover:-translate-y-0.5 outline-none cursor-pointer shadow-sm",
                  isLight 
                    ? "bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-200" 
                    : "bg-neutral-800 hover:bg-neutral-750 text-neutral-100 border-neutral-700"
                )}
              >
                <span>+30 Min</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  addStudyTime(1.0);
                  triggerHaptic('success');
                  triggerCelebration("1.0 Hour logged! Fantastic progress. 🚀");
                }}
                className={cn(
                  "flex-1 sm:flex-none px-4 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 active:scale-95 hover:-translate-y-0.5 outline-none cursor-pointer shadow-sm",
                  isLight 
                    ? "bg-primary-600 hover:bg-primary-700 text-white" 
                    : "bg-primary-500 hover:bg-primary-600 text-white"
                )}
              >
                <span>+1.0 Hour</span>
              </button>
            </div>
          </div>
        </div>

        {/* Next Deadline */}
        {nextAssessment && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={cn(
                "text-sm font-medium uppercase tracking-wider transition-colors duration-300",
                isLight ? "text-neutral-500" : "text-neutral-300"
              )}>
                Next Deadline
              </h3>
              <Link 
                to="/assessments" 
                className={cn(
                  "text-xs font-medium transition-colors duration-300",
                  isLight ? "text-primary-600 hover:text-primary-700" : "text-primary-400 hover:text-primary-300"
                )}
              >
                View all
              </Link>
            </div>
            
            <Link 
              to={`/assessments`} 
              className={cn(
                "block rounded-2xl p-5 border transition-all duration-300",
                isLight ? "bg-white border-neutral-200 active:bg-neutral-100 shadow-sm" : "bg-neutral-900 border-neutral-800 active:bg-neutral-800"
              )}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full",
                    nextAssessment.type === 'Quiz' 
                      ? (isLight ? "bg-purple-100 text-purple-700" : "bg-purple-500/20 text-purple-300")
                      : nextAssessment.type === 'Assignment'
                      ? (isLight ? "bg-blue-100 text-blue-700" : "bg-blue-500/20 text-blue-300")
                      : (isLight ? "bg-orange-100 text-orange-700" : "bg-orange-500/20 text-orange-300")
                  )}>
                    {nextAssessment.type}
                  </span>
                  <h4 className={cn(
                    "text-base font-semibold mt-2 transition-colors duration-300",
                    isLight ? "text-neutral-950" : "text-white"
                  )}>
                    {nextAssessment.title}
                  </h4>
                </div>
                <div className={cn(
                  "rounded-xl px-3 py-2 text-center transition-colors duration-300",
                  isLight ? "bg-neutral-100" : "bg-neutral-800"
                )}>
                  <div className={cn(
                    "text-lg font-bold transition-colors duration-300",
                    isLight ? "text-neutral-800" : "text-white"
                  )}>
                    {daysUntilNext}
                  </div>
                  <div className={cn(
                    "text-[10px] uppercase tracking-wide transition-colors duration-300",
                    isLight ? "text-neutral-400" : "text-neutral-400"
                  )}>
                    Days
                  </div>
                </div>
              </div>
              <div className={cn(
                "flex items-center gap-1.5 text-xs transition-colors duration-300",
                isLight ? "text-neutral-500" : "text-neutral-400"
              )}>
                <Calendar className="w-3.5 h-3.5" />
                <span>Due {parseISO(nextAssessment.dueDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
