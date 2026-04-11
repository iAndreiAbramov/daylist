import { Button } from '@/shared/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/Dialog';
import React from 'react';

interface DeviceTrustModalProps {
  open: boolean;
  nextTrust: 'personal' | 'shared';
  onConfirm: () => void;
  onCancel: () => void;
}

const CONTENT: Record<
  'personal' | 'shared',
  { title: string; description: string; confirm: string }
> = {
  personal: {
    title: 'Переключить в режим личного устройства?',
    description:
      'Данные будут сохраняться локально в браузере и станут доступны без авторизации и интернета. Убедитесь, что устройством пользуетесь только вы.',
    confirm: 'Да, личное устройство',
  },
  shared: {
    title: 'Переключить в режим общего устройства?',
    description:
      'Для доступа к данным потребуется авторизация. Это защитит вашу информацию, если устройством пользуются несколько человек.',
    confirm: 'Да, общее устройство',
  },
};

export const DeviceTrustModal: React.FC<DeviceTrustModalProps> = ({
  open,
  nextTrust,
  onConfirm,
  onCancel,
}) => {
  const { title, description, confirm } = CONTENT[nextTrust];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button onClick={onConfirm}>{confirm}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
