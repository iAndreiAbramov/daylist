import clsx from 'clsx';
import React from 'react';

const TaskSkeletonRow: React.FC = () => (
  <div
    className={clsx(
      'flex items-center gap-2 py-1.5 pr-2 pl-2',
      'animate-pulse',
    )}
  >
    {/* drag handle placeholder */}
    <div className="bg-muted h-3.5 w-3.5 shrink-0 rounded-sm" />
    {/* checkbox placeholder */}
    <div className="bg-muted h-4 w-4 shrink-0 rounded" />
    {/* title placeholder */}
    <div className="bg-muted h-3.5 w-2/3 rounded-sm" />
  </div>
);

export const TasksLoading: React.FC = () => {
  return (
    <div className="space-y-0.5 py-2" aria-busy="true" aria-live="polite">
      <TaskSkeletonRow />
      <TaskSkeletonRow />
      <TaskSkeletonRow />
      <TaskSkeletonRow />
      <TaskSkeletonRow />
    </div>
  );
};
