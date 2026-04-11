import { useAuthStore } from '@/entities/auth';
import { AuthModal } from '@/features/auth-modal';
import { useDeviceTrustStore } from '@/features/device-trust';
import { Button } from '@/shared/components/ui/Button';
import { Switch } from '@/shared/components/ui/Switch';
import { LogIn, LogOut } from 'lucide-react';
import React, { useState } from 'react';
import { DeviceTrustModal } from './components/DeviceTrustModal';

export const AccountPage: React.FC = () => {
  const { authStatus, logout } = useAuthStore();
  const trust = useDeviceTrustStore((s) => s.trust);
  const setTrust = useDeviceTrustStore((s) => s.setTrust);

  const [deviceModalOpen, setDeviceModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const isPersonal = trust === 'personal';
  const nextTrust = isPersonal ? 'shared' : 'personal';

  const handleToggle = () => {
    setDeviceModalOpen(true);
  };

  const handleConfirm = () => {
    setTrust(nextTrust);
    setDeviceModalOpen(false);
  };

  const handleCancel = () => {
    setDeviceModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-foreground mb-6 text-xl font-semibold">Аккаунт</h1>

      <section className="mb-6">
        <h2 className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
          Устройство
        </h2>
        <div className="border-border bg-card rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-foreground text-sm font-medium">
                Личное устройство
              </span>
              <span className="text-muted-foreground text-xs">
                {isPersonal
                  ? 'Данные хранятся локально, доступны офлайн'
                  : 'Для доступа требуется авторизация'}
              </span>
            </div>
            <Switch
              checked={isPersonal}
              onCheckedChange={handleToggle}
              aria-label="Личное устройство"
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
          Авторизация
        </h2>
        <div className="border-border bg-card rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-foreground text-sm font-medium">
                {authStatus === 'loggedIn'
                  ? 'Вы вошли в аккаунт'
                  : 'Вы не авторизованы'}
              </span>
              <span className="text-muted-foreground text-xs">
                {authStatus === 'loggedIn'
                  ? 'Данные синхронизируются с сервером'
                  : 'Войдите, чтобы синхронизировать данные'}
              </span>
            </div>
            {authStatus === 'loggedIn' ? (
              <Button variant="outline" size="sm" onClick={() => void logout()}>
                <LogOut size={14} />
                Выйти
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAuthModalOpen(true)}
              >
                <LogIn size={14} />
                Войти
              </Button>
            )}
          </div>
        </div>
      </section>

      {trust !== 'unknown' && (
        <DeviceTrustModal
          open={deviceModalOpen}
          nextTrust={nextTrust}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
};
