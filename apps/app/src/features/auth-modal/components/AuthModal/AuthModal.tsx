import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/Dialog';
import React, { useState } from 'react';
import { LoginForm } from '../LoginForm';
import { RegisterForm } from '../RegisterForm';

type AuthView = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  footer?: React.ReactNode;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onOpenChange,
  footer,
}) => {
  const [view, setView] = useState<AuthView>('login');

  const handleSuccess = () => {
    onOpenChange(false);
    setView('login');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setView('login');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{view === 'login' ? 'Вход' : 'Регистрация'}</DialogTitle>
          <DialogDescription>
            {view === 'login'
              ? 'Войдите, чтобы синхронизировать данные между устройствами'
              : 'Создайте аккаунт для синхронизации данных'}
          </DialogDescription>
        </DialogHeader>

        {view === 'login' ? (
          <LoginForm
            onSuccess={handleSuccess}
            onSwitchToRegister={() => setView('register')}
          />
        ) : (
          <RegisterForm
            onSuccess={handleSuccess}
            onSwitchToLogin={() => setView('login')}
          />
        )}

        {footer}
      </DialogContent>
    </Dialog>
  );
};
