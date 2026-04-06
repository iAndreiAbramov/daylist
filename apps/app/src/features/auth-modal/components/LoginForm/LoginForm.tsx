import { Button } from '@/shared/components/ui/Button';
import { FieldError } from '@/shared/components/ui/FieldError';
import { FormError } from '@/shared/components/ui/FormError';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import React from 'react';
import { useLoginForm } from './useLoginForm';

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSuccess,
  onSwitchToRegister,
}) => {
  const { errors, isSubmitting, serverError, clearOnChange, onSubmit } =
    useLoginForm(onSuccess);

  return (
    <form onSubmit={onSubmit}>
      <div>
        <Label htmlFor="login-email" className="mb-2 block">
          Email
        </Label>
        <Input
          id="login-email"
          type="email"
          placeholder="email@example.com"
          autoComplete="email"
          {...clearOnChange('email')}
        />
        <FieldError>{errors.email?.message}</FieldError>
      </div>

      <div>
        <Label htmlFor="login-password" className="mb-2 block">
          Пароль
        </Label>
        <Input
          id="login-password"
          variant="password"
          autoComplete="current-password"
          {...clearOnChange('password')}
        />
        <FieldError>{errors.password?.message}</FieldError>
      </div>

      <FormError className="mb-2">{serverError}</FormError>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Вход...' : 'Войти'}
      </Button>

      <p className="text-muted-foreground mt-4 text-center text-sm">
        Нет аккаунта?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-foreground underline underline-offset-4"
        >
          Зарегистрироваться
        </button>
      </p>
    </form>
  );
};
