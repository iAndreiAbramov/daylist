import type { BaseUiProps } from '@/shared/types/BaseUiProps';
import { cn } from '@/shared/utils/cn';
import React from 'react';

export const FieldError: React.FC<BaseUiProps> = ({ className, children }) => {
  return (
    <p
      className={cn(
        'mt-1 min-h-5',
        'text-destructive text-right text-xs',
        className,
      )}
    >
      {children}
    </p>
  );
};
