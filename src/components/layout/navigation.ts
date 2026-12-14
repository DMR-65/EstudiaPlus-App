import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  ListTodo,
  Sun,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const navigationItems: NavigationItem[] = [
  { label: 'Hoy', path: '/hoy', icon: Sun },
  { label: 'Panel', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Perfil del estudiante', path: '/perfil', icon: UserRound },
  { label: 'Asignaturas', path: '/asignaturas', icon: BookOpen },
  { label: 'Tareas', path: '/tareas', icon: ListTodo },
  { label: 'Evaluaciones', path: '/evaluaciones', icon: ClipboardCheck },
  { label: 'Calendario', path: '/calendario', icon: CalendarDays },
];

export const mobileNavigationItems: NavigationItem[] = [
  { label: 'Hoy', path: '/hoy', icon: Sun },
  { label: 'Tareas', path: '/tareas', icon: ListTodo },
  { label: 'Calendario', path: '/calendario', icon: CalendarDays },
  { label: 'Perfil', path: '/perfil', icon: UserRound },
];

export function getSectionTitle(pathname: string): string {
  const item = [...navigationItems]
    .sort((a, b) => b.path.length - a.path.length)
    .find((entry) => pathname.startsWith(entry.path));

  return item?.label ?? 'Estudia+';
}
