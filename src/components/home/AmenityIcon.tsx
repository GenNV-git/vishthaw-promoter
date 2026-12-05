import * as Icons from 'lucide-react';

/**
 * Turns the icon name typed in Admin -> Amenities (any lucide.dev name, e.g.
 * "Droplets") into the icon, falling back to a neutral mark for unknown names.
 */
export function AmenityIcon({
  name,
  size = 22,
  className,
  strokeWidth,
}: {
  name?: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Fallback = Icons.Sparkles;
  const Cmp =
    (name && (Icons as unknown as Record<string, typeof Fallback>)[name]) || Fallback;
  return <Cmp size={size} className={className} strokeWidth={strokeWidth} />;
}
