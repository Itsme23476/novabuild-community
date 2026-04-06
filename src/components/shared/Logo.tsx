import { Sparkles } from 'lucide-react';

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative w-9 h-9 flex items-center justify-center">
        <div className="absolute inset-0 rounded-xl gradient-bg opacity-90" />
        <Sparkles className="relative w-4.5 h-4.5 text-white" />
      </div>
      {!collapsed && (
        <span className="text-lg font-bold tracking-tight">
          <span className="gradient-text">Nova</span>
          <span className="text-text-primary">Build</span>
        </span>
      )}
    </div>
  );
}
