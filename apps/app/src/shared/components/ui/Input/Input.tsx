import { cn } from '@/shared/utils/cn';
import clsx from 'clsx';
import { Eye, EyeOff } from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';

type InputVariant = 'text' | 'password';

interface InputProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  variant?: InputVariant;
  type?: React.ComponentProps<'input'>['type'];
}

const inputStyles = clsx(
  'flex h-10 w-full',
  'border-input rounded-md border px-3 py-2',
  'bg-background ring-offset-background',
  'text-base md:text-sm',
  'file:text-foreground file:border-0 file:bg-transparent file:text-sm file:font-medium',
  'placeholder:text-muted-foreground',
  'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
  'disabled:cursor-not-allowed disabled:opacity-50',
);

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, type, ...props }, ref) => {
    const [visible, setVisible] = useState(false);

    if (variant === 'password') {
      return (
        <div className="relative">
          <input
            type={visible ? 'text' : 'password'}
            className={cn(inputStyles, 'pr-10', className)}
            ref={ref}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className={cn(
              'text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2',
              'hover:text-foreground transition-colors',
            )}
            tabIndex={-1}
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
          >
            {visible ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      );
    }

    return (
      <input
        type={type}
        className={cn(inputStyles, className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
