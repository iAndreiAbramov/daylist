import { useAuthStore } from '@/entities/auth';
import { apiClient } from '@/shared/api/apiClient';
import { useClearOnChange } from '@/shared/hooks/useClearOnChange';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ITokenPairResponse } from '@daylist/common';
import { type LoginFormValues, loginSchema } from './loginSchema';

export const useLoginForm = (onSuccess: () => void) => {
  const { setTokens } = useAuthStore();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const clearOnChange = useClearOnChange(registerField, setServerError);

  const onSubmit = handleSubmit(async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const { data: tokens } = await apiClient.post<ITokenPairResponse>(
        ApiRoute.Login(),
        values,
      );
      setTokens(tokens);
      onSuccess();
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 401) {
        setServerError('Неверный email или пароль');
      } else {
        setServerError('Произошла ошибка. Попробуйте позже');
      }
    }
  });

  return { errors, isSubmitting, serverError, clearOnChange, onSubmit };
};
