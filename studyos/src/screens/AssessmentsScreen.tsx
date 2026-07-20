import { differenceInDays, isPast, parseISO } from 'date-fns';
import { AlertCircle, Calendar, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import React, { useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStore } from '../store';
import { cn, triggerHaptic } from '../lib/utils';
import { Assessment } from '../types';

export default function AssessmentsScreen() {
  const { state } = useStore();
  const { assessments, modules, theme } = state;
  const isLight = theme === 'light';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Sort assessments by due date
  const sortedAssessments = [...assessments].sort((a, b) => 
    parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime()
  );

  const toggleExpand = (id: string) => {
    triggerHaptic('light');
    setExpandedId(prev => prev === id ? null : id);
  };

  const getUrgencyColor = (days: number, past: boolean) => {
    if (past) {
      return isLight 
        ? 'text-neutral-400 border-neutral-200 bg-neutral-100' 
        : 'text-neutral-500 border-neutral-700 bg-neutral-800/50';
    }
    if (days < 2) {
      return isLight 
        ? 'text-red-700 border-red-200 bg-red-50' 
        : 'text-red-400 border-red-500/30 bg-red-500/10';
    }
    if (days < 5) {
      return isLight 
        ? 'text-amber-700 border-amber-200 bg-amber-50' 
        : 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    }
    return isLight 
      ? 'text-emerald-700 border-emerald-200 bg-emerald-50' 
      : 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  };

  return (
    <div className="pb-24">
      <ScreenHeader title="Assessments" subtitle="Track your upcoming deadlines" />

      <div className="px-4 space-y-4">
        {sortedAssessments.map(assessment => {
          const dueDate = parseISO(assessment.dueDate);
          const past = isPast(dueDate);
          const daysLeft = differenceInDays(dueDate, new Date());
          const isExpanded = expandedId === assessment.id;
          
          const relatedModules = assessment.relatedModuleIds.map(id => modules.find(m => m.id === id)).filter(Boolean);
          const completedRelated = relatedModules.filter(m => m?.status === 'Completed').length;
          const totalRelated = relatedModules.length;

          return (
            <div key={assessment.id} className={cn(
              "border rounded-2xl overflow-hidden transition-all duration-300",
              isLight ? "bg-white border-neutral-200 shadow-sm" : "bg-neutral-900 border-neutral-800"
            )}>
              <button 
                onClick={() => toggleExpand(assessment.id)}
                className={cn(
                  "w-full text-left p-5 flex items-start justify-between transition-colors",
                  isLight ? "active:bg-neutral-50" : "active:bg-neutral-800/50"
                )}
              >
                <div className="pr-4">
                  <div className="flex items-center gap-2 mb-2">
                     <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm",
                      assessment.type === 'Quiz' 
                        ? (isLight ? "bg-purple-100 text-purple-700 font-semibold" : "bg-purple-500/20 text-purple-300")
                        : assessment.type === 'Assignment' 
                        ? (isLight ? "bg-blue-100 text-blue-700 font-semibold" : "bg-blue-500/20 text-blue-300")
                        : (isLight ? "bg-orange-100 text-orange-700 font-semibold" : "bg-orange-500/20 text-orange-300")
                    )}>
                      {assessment.type}
                    </span>
                    {!past && (
                       <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-sm border", getUrgencyColor(daysLeft, past))}>
                          {daysLeft === 0 ? 'Due Today' : `${daysLeft} days left`}
                       </span>
                    )}
                    {past && (
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-sm border",
                        isLight ? "text-neutral-400 border-neutral-200 bg-neutral-100" : "text-neutral-500 border-neutral-700 bg-neutral-800"
                      )}>
                        Past Due
                      </span>
                    )}
                  </div>
                  <h3 className={cn(
                    "text-base font-semibold transition-colors",
                    isLight ? "text-neutral-900" : "text-white"
                  )}>{assessment.title}</h3>
                  <div className={cn(
                    "flex items-center gap-1 mt-1 text-xs transition-colors",
                    isLight ? "text-neutral-500" : "text-neutral-400"
                  )}>
                    <Calendar className="w-3 h-3" />
                    <span>{dueDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
                
                <div className={cn(
                  "mt-1 p-1.5 rounded-full transition-colors",
                  isLight ? "bg-neutral-100 text-neutral-500" : "bg-neutral-800/50 text-neutral-400"
                )}>
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isExpanded && (
                <div className={cn(
                  "px-5 pb-5 border-t pt-4 transition-colors",
                  isLight ? "border-neutral-100" : "border-neutral-800/50"
                )}>
                  <p className={cn(
                    "text-sm mb-5 leading-relaxed transition-colors",
                    isLight ? "text-neutral-700" : "text-neutral-300"
                  )}>{assessment.description}</p>
                  
                  {/* Preparation Checklist */}
                  <div className="mb-4">
                    <div className="flex justify-between items-end mb-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Preparation Progress</h4>
                      <span className={cn(
                        "text-xs font-medium transition-colors",
                        isLight ? "text-primary-600" : "text-primary-400"
                      )}>{completedRelated}/{totalRelated} Modules</span>
                    </div>
                    {/* Progress bar */}
                    <div className={cn(
                      "h-1.5 w-full rounded-full overflow-hidden mb-3 transition-colors",
                      isLight ? "bg-neutral-100" : "bg-neutral-800"
                    )}>
                      <div 
                        className={cn(
                          "h-full transition-all duration-500",
                          isLight ? "bg-primary-600" : "bg-primary-500"
                        )}
                        style={{ width: `${totalRelated > 0 ? (completedRelated / totalRelated) * 100 : 0}%` }}
                      />
                    </div>
                    
                    <div className="space-y-2 mt-3">
                      {relatedModules.map((m: any) => (
                        <div key={m.id} className="flex items-center gap-2 text-sm">
                          <CheckCircle className={cn(
                            "w-4 h-4", 
                            m.status === 'Completed' 
                              ? (isLight ? "text-primary-600" : "text-primary-500") 
                              : (isLight ? "text-neutral-300" : "text-neutral-700")
                          )} />
                          <span className={m.status === 'Completed' 
                            ? "text-neutral-400 line-through" 
                            : (isLight ? "text-neutral-700" : "text-neutral-200")
                          }>
                            {m.subject} - Module {m.moduleNumber}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Required Concepts */}
                  {assessment.requiredConcepts.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">Required Concepts</h4>
                      <div className="flex flex-wrap gap-2">
                        {assessment.requiredConcepts.map(concept => (
                          <span key={concept} className={cn(
                            "text-xs px-2 py-1 rounded-md transition-colors",
                            isLight 
                              ? "bg-neutral-100 text-neutral-700 border border-neutral-200" 
                              : "bg-neutral-800 text-neutral-300"
                          )}>
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
