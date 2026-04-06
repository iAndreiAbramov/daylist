export const ApiRoute = {
  Login: () => '/auth/login',
  Register: () => '/auth/register',
  Refresh: () => '/auth/refresh',
  Logout: () => '/auth/logout',
} as const;
