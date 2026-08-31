export const AppRoute = {
  Tasks: () => '/tasks',
  TaskDetail: (id: string) => `/tasks/${id}`,
  Notes: () => '/notes',
  Finance: () => '/finance',
  Account: () => '/account',
} as const;
