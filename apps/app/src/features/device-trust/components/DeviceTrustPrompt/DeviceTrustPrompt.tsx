import { Button } from '@/shared/components/ui/Button';
import clsx from 'clsx';
import React from 'react';
import { useDeviceTrustStore } from '../../store/useDeviceTrustStore';

export const DeviceTrustPrompt: React.FC = () => {
  const setTrust = useDeviceTrustStore((s) => s.setTrust);

  return (
    <div
      className={clsx(
        'flex items-center justify-center',
        'h-svh px-4',
        'bg-background',
      )}
    >
      <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
        <h1 className="text-foreground text-2xl font-semibold">daylist</h1>

        <p className="text-foreground text-lg font-medium">
          Это ваше личное устройство?
        </p>

        <p className="text-muted-foreground text-sm">
          На личном устройстве данные сохраняются локально и доступны без
          интернета. На общем устройстве потребуется авторизация для защиты
          приватности.
        </p>

        <div className="flex w-full flex-col gap-3">
          <Button onClick={() => setTrust('personal')}>Да, личное</Button>
          <Button variant="outline" onClick={() => setTrust('shared')}>
            Нет, общее
          </Button>
        </div>
      </div>
    </div>
  );
};
