/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import AssessmentsScreen from './screens/AssessmentsScreen';
import Dashboard from './screens/Dashboard';
import ModulesScreen from './screens/ModulesScreen';
import PlannerScreen from './screens/PlannerScreen';
import ResourcesScreen from './screens/ResourcesScreen';
import { StoreProvider, useStore } from './store';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

function AppLayout() {
  const { state, celebration, clearCelebration } = useStore();
  const isLight = state.theme === 'light';

  return (
    <div className={cn(
      "min-h-screen font-sans mx-auto max-w-md w-full relative overflow-x-hidden border-x shadow-2xl transition-all duration-300",
      isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-950 border-neutral-900 text-neutral-100"
    )}>
      <main className="min-h-screen w-full">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/modules" element={<ModulesScreen />} />
          <Route path="/assessments" element={<AssessmentsScreen />} />
          <Route path="/planner" element={<PlannerScreen />} />
          <Route path="/resources" element={<ResourcesScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />

      <AnimatePresence>
        {celebration && (
          <CelebrationOverlay 
            message={celebration.message} 
            onComplete={clearCelebration} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MainContainer() {
  const { state } = useStore();
  const isLight = state.theme === 'light';

  return (
    <div className={cn(
      "min-h-screen flex justify-center transition-colors duration-300 w-full",
      isLight ? "bg-neutral-100" : "bg-neutral-950 sm:bg-black"
    )}>
      <AppLayout />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <MainContainer />
      </BrowserRouter>
    </StoreProvider>
  );
}

