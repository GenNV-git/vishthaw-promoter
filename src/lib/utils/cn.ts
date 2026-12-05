import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merges Tailwind classes so later props reliably override base styles. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
