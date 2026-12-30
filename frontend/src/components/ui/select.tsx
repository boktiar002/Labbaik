import type { Ref, SelectHTMLAttributes } from 'react';

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: {
    value: string | number;
    label: string;
  }[];
  ref?: Ref<HTMLSelectElement>;
};

export function Select({
  label,
  error,
  options,
  ref,
  ...props
}: Props) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>

      <select
        ref={ref}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <span className="text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}
