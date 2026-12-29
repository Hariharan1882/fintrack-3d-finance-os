import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center mb-4 text-emerald-400">
        {icon ?? <Inbox className="w-7 h-7" />}
      </div>
      <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="text-sm max-w-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 h-56 skeleton" />
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          <div className="h-26 skeleton" />
          <div className="h-26 skeleton" />
          <div className="h-26 skeleton" />
          <div className="h-26 skeleton" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 h-80 skeleton" />
        <div className="h-80 skeleton" />
      </div>
    </div>
  );
}
