import type { ReactNode } from 'react';

const colors = {
  green: 'bg-green-100 text-green-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-gray-100 text-gray-600',
};

type Props = {
  children: ReactNode;
  color?: keyof typeof colors;
};

export function Badge({
  children,
  color = 'gray',
}: Props) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colors[color]}`}
    >
      {children}
    </span>
  );
}