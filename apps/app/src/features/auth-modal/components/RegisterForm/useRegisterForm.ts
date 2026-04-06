import { useAuthStore } from '@/entities/auth';
import { apiClient } from '@/shared/api/apiClient';
import { useClearOnChange } from '@/shared/hooks/useClearOnChange';
import { ApiRoute } from '@/shared/routing/ApiRoute';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ITokenPairResponse } from '@daylist/common';
import { type RegisterFormValues, registerSchema } from './registerSchema';

export const useRegisterForm = (onSuccess: () => void) => {
  const { setTokens } = useAuthStore();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const clearOnChange = useClearOnChange(registerField, setServerError);

  const onSubmit = handleSubmit(async (values: RegisterFormValues) => {
    setServerError(null);

    try {
      const { data: tokens } = await apiClient.post<ITokenPairResponse>(
        ApiRoute.Register(),
        { email: values.email, password: values.password },
      );
      setTokens(tokens);
      onSuccess();
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        setServerError('Этот email уже зарегистрирован');
      } else {
        setServerError('Произошла ошибка. Попробуйте позже');
      }
    }
  });

  return { errors, isSubmitting, serverError, clearOnChange, onSubmit };
};
