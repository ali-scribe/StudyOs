import React, { createContext, useContext, useEffect, useState } from 'react';
import { defaultState } from './data';
import { AppState, Module, Resource } from './types';

interface StoreContextType {
  state: AppState;
  updateModule: (moduleId: string, updates: Partial<Module>) => void;
  addResource: (resource: Resource) => void;
  deleteResource: (resourceId: string) => void;
  setRemindersEnabled: (enabled: boolean) => void;
  resetToDefaults: () => void;
  celebration: { message: string } | null;
  triggerCelebration: (message: string) => void;
  clearCelebration: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  addStudyTime: (hours: number) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEY = 'studyos_state';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse state', e);
      }
    }
    return defaultState;
  });

  const [celebration, setCelebration] = useState<{ message: string } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const triggerCelebration = (message: string) => {
    setCelebration({ message });
  };

  const clearCelebration = () => {
    setCelebration(null);
  };

  const updateModule = (moduleId: string, updates: Partial<Module>) => {
    setState(prev => {
      const original = prev.modules.find(m => m.id === moduleId);
      if (original && original.status !== 'Completed' && updates.status === 'Completed') {
        // Trigger a nice celebration
        triggerCelebration(`${original.subject} Module ${original.moduleNumber} is fully Completed! 🌟`);
      }
      return {
        ...prev,
        modules: prev.modules.map(m => m.id === moduleId ? { ...m, ...updates } : m)
      };
    });
  };

  const addResource = (resource: Resource) => {
    setState(prev => ({
      ...prev,
      resources: [...prev.resources, resource]
    }));
  };

  const deleteResource = (resourceId: string) => {
    setState(prev => ({
      ...prev,
      resources: prev.resources.filter(r => r.id !== resourceId)
    }));
  };

  const setRemindersEnabled = (enabled: boolean) => {
    setState(prev => ({ ...prev, remindersEnabled: enabled }));
    if (enabled && 'Notification' in window) {
      Notification.requestPermission();
    }
  };

  const setTheme = (theme: 'light' | 'dark') => {
    setState(prev => ({ ...prev, theme }));
  };

  const addStudyTime = (hours: number) => {
    setState(prev => {
      const todayStr = new Date().toISOString().split('T')[0];
      const history = prev.studyHistory || [];
      const index = history.findIndex(h => h.date === todayStr);
      let newHistory;
      if (index !== -1) {
        newHistory = history.map((h, idx) => idx === index ? { ...h, hours: Math.round((h.hours + hours) * 100) / 100 } : h);
      } else {
        newHistory = [...history, { date: todayStr, hours: Math.round(hours * 100) / 100 }];
      }
      return { ...prev, studyHistory: newHistory };
    });
  };

  const resetToDefaults = () => {
    setState(defaultState);
  };

  return (
    <StoreContext.Provider value={{ state, updateModule, addResource, deleteResource, setRemindersEnabled, resetToDefaults, celebration, triggerCelebration, clearCelebration, setTheme, addStudyTime }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
