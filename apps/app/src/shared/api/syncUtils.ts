import axios from 'axios';

export const toLocalDate = (value: Date | string): Date =>
  value instanceof Date ? value : new Date(value);

export const isNotFound = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 404;

export const isConflict = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 409;
