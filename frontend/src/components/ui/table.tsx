import type { ReactNode } from 'react';

type Props = {
  head: string[];
  children: ReactNode;
};

export function Table({ head, children }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
          <tr>
            {head.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-4 py-3"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 [&_td]:px-4 [&_td]:py-3">
          {children}
        </tbody>
      </table>
    </div>
  );
}