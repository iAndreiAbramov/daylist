import { cn } from '@/shared/utils/cn';
import * as React from 'react';

export type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, ...props }, ref) => (
    <input
      type="checkbox"
      ref={ref}
      className={cn(
        'h-4 w-4 shrink-0 cursor-pointer rounded',
        'border-border bg-input border',
        'accent-primary',
        className,
      )}
      {...props}
    />
  ),
);
Checkbox.displayName = 'Checkbox';
