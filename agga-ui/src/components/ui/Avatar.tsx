import React from 'react';

interface AvatarProps {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  color = '#1d4ed8',
  size = 'md',
  className = '',
}) => (
  <span
    style={{ backgroundColor: color }}
    className={[
      'inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 select-none',
      sizeMap[size],
      className,
    ].join(' ')}
  >
    {initials}
  </span>
);
