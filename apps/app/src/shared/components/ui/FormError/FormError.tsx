import type { BaseUiProps } from '@/shared/types/BaseUiProps';
import { cn } from '@/shared/utils/cn';
import React from 'react';

export const FormError: React.FC<BaseUiProps> = ({ className, children }) => {
  return (
    <p
      className={cn(
        'min-h-5',
        'text-destructive text-center text-xs',
        className,
      )}
    >
      {children}
    </p>
  );
};
