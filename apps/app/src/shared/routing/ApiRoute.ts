export const ApiRoute = {
  Login: () => '/auth/login',
  Register: () => '/auth/register',
  Refresh: () => '/auth/refresh',
  Logout: () => '/auth/logout',

  Categories: () => '/categories',
  Category: (id: string) => `/categories/${id}`,

  Tasks: () => '/tasks',
  Task: (id: string) => `/tasks/${id}`,

  Notes: () => '/notes',
  Note: (id: string) => `/notes/${id}`,

  FinanceEntries: () => '/finance/entries',
  FinanceEntry: (id: string) => `/finance/entries/${id}`,
} as const;
