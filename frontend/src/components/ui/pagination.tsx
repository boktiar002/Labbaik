import Link from 'next/link';

type Props = {
  page: number;
  limit: number;
  total: number;
  basePath: string;
  params: Record<string, string | undefined>;
};

export function Pagination({
  page,
  limit,
  total,
  basePath,
  params,
}: Props) {
  const pages = Math.max(1, Math.ceil(total / limit));

  const href = (targetPage: number) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        query.set(key, value);
      }
    }

    query.set('page', String(targetPage));

    return `${basePath}?${query.toString()}`;
  };

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
      <span>
        Page {page} of {pages} ({total} total)
      </span>

      <div className="flex gap-2">
        {page > 1 && (
          <Link
            className="rounded border px-3 py-1"
            href={href(page - 1)}
          >
            Prev
          </Link>
        )}

        {page < pages && (
          <Link
            className="rounded border px-3 py-1"
            href={href(page + 1)}
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
}