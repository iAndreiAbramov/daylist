import { AppRoute } from '@/shared/routing/AppRoute';
import { CheckSquare, FileText, Wallet } from 'lucide-react';

export const navItems = [
  { to: AppRoute.Tasks(), label: 'Задачи', icon: CheckSquare },
  { to: AppRoute.Notes(), label: 'Заметки', icon: FileText },
  { to: AppRoute.Finance(), label: 'Финансы', icon: Wallet },
];
