import clsx from 'clsx';
import React from 'react';
import { useMatches } from 'react-router-dom';

interface RouteHandle {
  title?: string;
}

export const Header: React.FC = () => {
  const matches = useMatches();

  // The deepest matched route carrying a `handle.title` wins (parent routes
  // like the layout do not declare one, so the leaf route's title is used).
  let title = '';
  for (let i = matches.length - 1; i >= 0 && !title; i--) {
    const handle = matches[i].handle as RouteHandle | undefined;
    title = handle?.title ?? '';
  }

  return (
    <header
      className={clsx(
        'flex shrink-0 items-center justify-between gap-2',
        'h-14 border-b px-4 md:px-6',
        'border-border',
      )}
    >
      <h1 className="text-foreground text-lg font-semibold">{title}</h1>
    </header>
  );
};
