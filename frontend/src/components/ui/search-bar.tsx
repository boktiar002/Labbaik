'use client';

import {
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import { useState } from 'react';

type Props = {
  placeholder: string;
};

export function SearchBar({ placeholder }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [value, setValue] = useState(
    params.get('search') ?? '',
  );

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();

        const next = new URLSearchParams(params.toString());

        if (value.trim()) {
          next.set('search', value.trim());
        } else {
          next.delete('search');
        }

        next.set('page', '1');

        router.replace(pathname + '?' + next.toString());
      }}
    >
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded border px-3 py-2 sm:w-80"
      />

      <button
        type="submit"
        className="rounded border px-3 py-2"
      >
        Search
      </button>
    </form>
  );
}