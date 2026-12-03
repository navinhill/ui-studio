/**
 * Curated icon palette for nav-item icon overrides.
 *
 * Lucide icons are tree-shaken static exports with no runtime name→component
 * map, so a dynamic `icons[name]` lookup is impossible to make bundle-safe.
 * Instead we expose a fixed, curated map of the icon names a user can pick
 * from when customizing a nav item. Keep this list small and relevent; add to
 * it deliberately.
 */

import {
  Banknote,
  BookOpen,
  Boxes,
  Calendar,
  ChartBar,
  ChartPie,
  CheckSquare,
  CircleDot,
  ClipboardList,
  Code2,
  Container,
  Folder,
  FolderOpen,
  Forklift,
  Gauge,
  GraduationCap,
  HeartPulse,
  Kanban,
  type LucideIcon,
  ListTodo,
  Lock,
  Mail,
  MessageSquare,
  Package,
  ReceiptText,
  Server,
  Settings,
  ShoppingBag,
  Star,
  TrendingUp,
  Truck,
  UserRound,
  Users,
} from 'lucide-react';

export const NAV_ICONS: Record<string, LucideIcon> = {
  banknote: Banknote,
  'book-open': BookOpen,
  boxes: Boxes,
  calendar: Calendar,
  'chart-bar': ChartBar,
  'chart-pie': ChartPie,
  'check-square': CheckSquare,
  'circle-dot': CircleDot,
  'clipboard-list': ClipboardList,
  'code-2': Code2,
  container: Container,
  folder: Folder,
  'folder-open': FolderOpen,
  forklift: Forklift,
  gauge: Gauge,
  'graduation-cap': GraduationCap,
  'heart-pulse': HeartPulse,
  kanban: Kanban,
  'list-todo': ListTodo,
  lock: Lock,
  mail: Mail,
  'message-square': MessageSquare,
  package: Package,
  'receipt-text': ReceiptText,
  server: Server,
  settings: Settings,
  'shopping-bag': ShoppingBag,
  star: Star,
  'trending-up': TrendingUp,
  truck: Truck,
  'user-round': UserRound,
  users: Users,
} as const;

export const NAV_ICON_NAMES = Object.keys(NAV_ICONS) as string[];

/** Resolve an override icon by name; undefined = keep/revert to default. */
export function resolveNavIcon(
  name: string | undefined,
): LucideIcon | undefined {
  if (!name) return undefined;
  return NAV_ICONS[name];
}
