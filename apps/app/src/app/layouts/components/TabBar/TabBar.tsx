import { AppRoute } from '@/shared/routing/AppRoute';
import clsx from 'clsx';
import { UserRound } from 'lucide-react';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { navItems } from '../../navItems';

export const TabBar: React.FC = () => {
  return (
    <nav
      className={clsx(
        'fixed right-0 bottom-0 left-0 z-50',
        'flex',
        'border-t md:hidden',
        'border-border bg-sidebar',
      )}
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            clsx(
              'flex flex-1 flex-col items-center justify-center gap-1',
              'py-3',
              'text-xs',
              'transition-colors',
              isActive ? 'text-foreground' : 'text-muted-foreground',
            )
          }
        >
          <Icon size={20} />
          {label}
        </NavLink>
      ))}

      <NavLink
        to={AppRoute.Account()}
        className={({ isActive }) =>
          clsx(
            'flex flex-1 flex-col items-center justify-center gap-1',
            'py-3',
            'text-xs',
            'transition-colors',
            isActive ? 'text-foreground' : 'text-muted-foreground',
          )
        }
      >
        <UserRound size={20} />
        Аккаунт
      </NavLink>
    </nav>
  );
};
