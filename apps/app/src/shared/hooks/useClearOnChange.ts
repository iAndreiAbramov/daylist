import { useCallback } from 'react';
import type { ChangeEvent } from 'react';
import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';

export const useClearOnChange = <T extends FieldValues>(
  registerField: UseFormRegister<T>,
  setServerError: (error: string | null) => void,
) =>
  useCallback(
    (fieldName: Path<T>) => {
      const field = registerField(fieldName);
      return {
        ...field,
        onChange: (e: ChangeEvent<HTMLInputElement>) => {
          setServerError(null);
          return field.onChange(e);
        },
      };
    },
    [registerField, setServerError],
  );
