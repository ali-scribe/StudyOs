import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') {
  if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
    try {
      switch (type) {
        case 'light':
          window.navigator.vibrate(12);
          break;
        case 'medium':
          window.navigator.vibrate(25);
          break;
        case 'heavy':
          window.navigator.vibrate(45);
          break;
        case 'success':
          window.navigator.vibrate([15, 40, 15]);
          break;
        case 'warning':
          window.navigator.vibrate([40, 50, 40]);
          break;
        case 'error':
          window.navigator.vibrate([70, 60, 70]);
          break;
      }
    } catch (e) {
      // Ignored for environments restricting vibration APIs (like some iframes)
    }
  }
}
