import { Button } from '@/shared/components/ui/Button';
import { FieldError } from '@/shared/components/ui/FieldError';
import { FormError } from '@/shared/components/ui/FormError';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import React from 'react';
import { useRegisterForm } from './useRegisterForm';

interface RegisterFormProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSuccess,
  onSwitchToLogin,
}) => {
  const { errors, isSubmitting, serverError, clearOnChange, onSubmit } =
    useRegisterForm(onSuccess);

  return (
    <form onSubmit={onSubmit}>
      <div>
        <Label htmlFor="register-email" className="mb-2 block">
          Email
        </Label>
        <Input
          id="register-email"
          type="email"
          placeholder="email@example.com"
          autoComplete="email"
          {...clearOnChange('email')}
        />
        <FieldError>{errors.email?.message}</FieldError>
      </div>

      <div>
        <Label htmlFor="register-password" className="mb-2 block">
          Пароль
        </Label>
        <Input
          id="register-password"
          variant="password"
          autoComplete="new-password"
          {...clearOnChange('password')}
        />
        <FieldError>{errors.password?.message}</FieldError>
      </div>

      <div>
        <Label htmlFor="register-confirm" className="mb-2 block">
          Подтвердите пароль
        </Label>
        <Input
          id="register-confirm"
          variant="password"
          autoComplete="new-password"
          {...clearOnChange('confirmPassword')}
        />
        <FieldError>{errors.confirmPassword?.message}</FieldError>
      </div>

      <FormError className="mb-2">{serverError}</FormError>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Регистрация...' : 'Зарегистрироваться'}
      </Button>

      <p className="text-muted-foreground mt-4 text-center text-sm">
        Уже есть аккаунт?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-foreground underline underline-offset-4"
        >
          Войти
        </button>
      </p>
    </form>
  );
};
