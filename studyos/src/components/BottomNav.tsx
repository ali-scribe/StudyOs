import { BookOpen, Calendar, Folder, LayoutDashboard, ListTodo } from 'lucide-react';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useStore } from '../store';

export function BottomNav() {
  const { state } = useStore();
  const isLight = state.theme === 'light';

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/modules', icon: BookOpen, label: 'Modules' },
    { to: '/assessments', icon: ListTodo, label: 'Assessments' },
    { to: '/planner', icon: Calendar, label: 'Planner' },
    { to: '/resources', icon: Folder, label: 'Resources' },
  ];

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 z-50 border-t pb-safe transition-colors duration-300",
      isLight ? "bg-white border-neutral-200" : "bg-neutral-900 border-neutral-800"
    )}>
      <nav className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors',
                isActive 
                  ? (isLight ? 'text-primary-600' : 'text-primary-400') 
                  : (isLight ? 'text-neutral-400 hover:text-neutral-600' : 'text-neutral-500 hover:text-neutral-300')
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('w-5 h-5', isActive && (isLight ? 'fill-primary-600/10' : 'fill-primary-400/20'))} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
