import { Calculator, Grid2x2, HandCoins, Home, Landmark, PiggyBank, Scale, Stamp, TrendingDown, Wallet } from 'lucide-react';
import type { ToolIcon as Kind } from '@/lib/tools';

const MAP: Record<Kind, typeof Calculator> = {
  area: Grid2x2,
  stamp: Stamp,
  emi: Calculator,
  rent: Scale,
  prepay: TrendingDown,
  eligible: Landmark,
  afford: Wallet,
};

export function ToolIcon({ icon, size = 22, className }: { icon: Kind; size?: number; className?: string }) {
  const Icon = MAP[icon] ?? Calculator;
  return <Icon size={size} strokeWidth={1.7} className={className} />;
}

export { Home, PiggyBank, HandCoins };
