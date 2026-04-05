import type { AuthStatus } from '@/entities/auth';
import clsx from 'clsx';
import { LogIn, LogOut } from 'lucide-react';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { navItems } from '../../navItems';

interface TabBarProps {
  authStatus: AuthStatus;
  onLogin: () => void;
  onLogout: () => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  authStatus,
  onLogin,
  onLogout,
}) => {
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

      <button
        type="button"
        onClick={authStatus === 'loggedIn' ? onLogout : onLogin}
        className={clsx(
          'flex flex-1 flex-col items-center justify-center gap-1',
          'py-3',
          'text-muted-foreground',
          'text-xs',
          'transition-colors',
        )}
      >
        {authStatus === 'loggedIn' ? (
          <>
            <LogOut size={20} />
            Выход
          </>
        ) : (
          <>
            <LogIn size={20} />
            Вход
          </>
        )}
      </button>
    </nav>
  );
};
