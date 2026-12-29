import {
  Briefcase,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Plane,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  ShoppingBasket,
  Tag,
  Target,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  Sparkles,
  PiggyBank,
  CreditCard,
  Coins,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  car: Car,
  film: Film,
  gift: Gift,
  'graduation-cap': GraduationCap,
  'heart-pulse': HeartPulse,
  home: Home,
  laptop: Laptop,
  plane: Plane,
  repeat: Repeat,
  'shield-check': ShieldCheck,
  'shopping-bag': ShoppingBag,
  'shopping-basket': ShoppingBasket,
  tag: Tag,
  target: Target,
  'trending-up': TrendingUp,
  utensils: Utensils,
  wallet: Wallet,
  zap: Zap,
  sparkles: Sparkles,
  'piggy-bank': PiggyBank,
  'credit-card': CreditCard,
  coins: Coins,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export function CategoryIcon({ name, className = 'w-4 h-4', color }: { name: string; className?: string; color?: string }) {
  const Icon = ICON_MAP[name] ?? Tag;
  return <Icon className={className} style={color ? { color } : undefined} />;
}
