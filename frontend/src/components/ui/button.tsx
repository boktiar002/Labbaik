import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
};

const styles = {
  primary: 'bg-emerald-800 text-white hover:bg-emerald-900',
  secondary:
    'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50',
  danger:
    'bg-red-50 text-red-700 border border-red-300 hover:bg-red-100',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: Props) {
  return (
    <button
      className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}