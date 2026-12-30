import type { InputHTMLAttributes, Ref } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

export function Input({
  label,
  error,
  className = '',
  ref,
  ...props
}: Props) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>

      <input
        ref={ref}
        className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-700 ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${className}`}
        {...props}
      />

      {error && (
        <span className="text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}