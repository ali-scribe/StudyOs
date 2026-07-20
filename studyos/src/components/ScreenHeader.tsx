import React from 'react';
import { useStore } from '../store';
import { cn } from '../lib/utils';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, action }: ScreenHeaderProps) {
  const { state } = useStore();
  const isLight = state.theme === 'light';

  return (
    <div className="flex items-center justify-between py-6 px-4">
      <div>
        <h1 className={cn(
          "text-2xl font-semibold tracking-tight transition-colors duration-300",
          isLight ? "text-neutral-950" : "text-white"
        )}>
          {title}
        </h1>
        {subtitle && (
          <p className={cn(
            "text-sm mt-1 transition-colors duration-300",
            isLight ? "text-neutral-500" : "text-neutral-400"
          )}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
