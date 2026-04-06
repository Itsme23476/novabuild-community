import { type ReactNode } from 'react';

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
}

export function GlowCard({
  children,
  className = '',
  glow = false,
  onClick,
}: GlowCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        glass rounded-2xl p-4 transition-all duration-300
        ${glow ? 'glow-border' : ''}
        ${onClick ? 'cursor-pointer hover:border-primary/30 hover:bg-bg-elevated/60' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
