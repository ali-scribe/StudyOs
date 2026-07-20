import { CheckCircle2, ChevronRight, Circle, Clock } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStore } from '../store';
import { Subject, Module, ModuleStatus } from '../types';
import { cn, triggerHaptic } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function ModulesScreen() {
  const { state, updateModule } = useStore();
  const { modules } = state;
  const isLight = state.theme === 'light';
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  
  // Group modules by subject
  const subjects = useMemo(() => {
    const subs = new Set<Subject>();
    modules.forEach(m => subs.add(m.subject));
    return Array.from(subs).sort();
  }, [modules]);

  const filteredModules = useMemo(() => {
    if (selectedSubject === 'All') return modules;
    return modules.filter(m => m.subject === selectedSubject);
  }, [modules, selectedSubject]);

  const toggleStatus = (module: Module) => {
    const nextStatus: Record<ModuleStatus, ModuleStatus> = {
      'Pending': 'In Progress',
      'In Progress': 'Completed',
      'Completed': 'Pending'
    };
    const next = nextStatus[module.status];
    if (next === 'Completed') {
      triggerHaptic('success');
    } else if (next === 'In Progress') {
      triggerHaptic('medium');
    } else {
      triggerHaptic('light');
    }
    updateModule(module.id, { status: next });
  };

  return (
    <div className="pb-24">
      <ScreenHeader title="Modules" subtitle="Track your course progression" />

      {/* Subject Filter */}
      <div className="px-4 mb-4 flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        <button
          onClick={() => {
            setSelectedSubject('All');
            triggerHaptic('light');
          }}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
            selectedSubject === 'All' 
              ? (isLight ? "bg-primary-600 text-white border-primary-600" : "bg-primary-500 text-white border-primary-500") 
              : (isLight ? "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800")
          )}
        >
          All Subjects
        </button>
        {subjects.map(sub => (
          <button
            key={sub}
            onClick={() => {
              setSelectedSubject(sub);
              triggerHaptic('light');
            }}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
              selectedSubject === sub 
                ? (isLight ? "bg-primary-600 text-white border-primary-600" : "bg-primary-500 text-white border-primary-500") 
                : (isLight ? "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800")
            )}
          >
            {sub}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {filteredModules.map(module => (
          <div key={module.id} className={cn(
            "border rounded-2xl p-4 flex items-center justify-between transition-all duration-300",
            isLight ? "bg-white border-neutral-200 shadow-sm" : "bg-neutral-900 border-neutral-800"
          )}>
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  "text-xs font-semibold transition-colors",
                  isLight ? "text-neutral-400" : "text-neutral-500"
                )}>{module.subject}</span>
                <span className={cn("w-1 h-1 rounded-full", isLight ? "bg-neutral-300" : "bg-neutral-700")}></span>
                <span className={cn(
                  "text-xs font-medium transition-colors",
                  isLight ? "text-neutral-500" : "text-neutral-400"
                )}>Module {module.moduleNumber}</span>
              </div>
              <h3 className={cn(
                "text-sm font-medium truncate transition-colors",
                isLight ? "text-neutral-900" : "text-white"
              )}>{module.title}</h3>
              <p className="text-xs text-neutral-500 truncate mt-0.5">{module.description}</p>
            </div>
            
            <button 
              onClick={() => toggleStatus(module)}
              className={cn(
                "flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full transition-all overflow-hidden",
                isLight ? "active:bg-neutral-100" : "active:bg-neutral-800"
              )}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={module.status}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  {module.status === 'Completed' && <CheckCircle2 className="w-6 h-6 text-green-500" />}
                  {module.status === 'In Progress' && <Clock className="w-6 h-6 text-amber-500" />}
                  {module.status === 'Pending' && <Circle className={cn("w-6 h-6", isLight ? "text-neutral-300" : "text-neutral-600")} />}
                </motion.div>
              </AnimatePresence>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
