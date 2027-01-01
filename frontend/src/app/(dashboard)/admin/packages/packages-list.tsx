'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';

import { PackageService } from '@/Resources/Package/Services/PackageServices';
import { errorMessage } from '@/config/axios-config';

import { PageHeader } from '@/components/ui/page-header';
import { SearchBar } from '@/components/ui/search-bar';
import { Pagination } from '@/components/ui/pagination';
import { Table } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

import { taka, date } from '@/lib/format';

type Props = {
  page: number;
  search: string;
  type?: 'HAJJ' | 'UMRAH';
};

export function PackagesList({
  page,
  search,
  type,
}: Props) {
  const query = useQuery({
    queryKey: ['packages', { page, search, type }],

    queryFn: () =>
      PackageService.list({
        page,
        search,
        type,
        limit: 10,
      }),
  });

  function filterHref(value?: 'HAJJ' | 'UMRAH') {
    const params = new URLSearchParams({
      page: '1',
      search,
    });

    if (value) {
      params.set('type', value);
    }

    return `/admin/packages?${params.toString()}`;
  }

  return (
    <>
      <PageHeader
        title="Packages"
        action={
          <Link
            href="/admin/packages/new"
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white"
          >
            Add package
          </Link>
        }
      />

      <div className="mb-4 flex gap-2">
        {[
          { label: 'All', value: undefined },
          { label: 'Hajj', value: 'HAJJ' as const },
          { label: 'Umrah', value: 'UMRAH' as const },
        ].map((filter) => (
          <Link
            key={filter.label}
            href={filterHref(filter.value)}
            className={`rounded-lg px-4 py-2 text-sm ${
              type === filter.value
                ? 'bg-emerald-800 text-white'
                : 'border bg-white'
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <div className="mb-4">
        <SearchBar placeholder="Search packages" />
      </div>

      {query.isPending && (
        <p role="status">Loading packages...</p>
      )}

      {query.isError && (
        <div role="alert" className="space-y-3">
          <p className="text-red-700">
            {errorMessage(query.error)}
          </p>

          <Button onClick={() => query.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {query.isSuccess && (
        <>
          {query.data.data.length === 0 ? (
            <EmptyState
              title="No packages found"
              text="Add a package or change your search."
            />
          ) : (
            <Table
              head={[
                'Package',
                'Type',
                'Price',
                'Departure',
                'Seats left',
                'Status',
              ]}
            >
              {query.data.data.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link
                      href={`/admin/packages/${item.id}`}
                      className="font-semibold text-emerald-800"
                    >
                      {item.name}
                    </Link>

                    <p className="text-xs text-gray-500">
                      {item.code}
                    </p>
                  </td>

                  <td>{item.type}</td>
                  <td>{taka(item.price)}</td>
                  <td>{date(item.departureDate)}</td>
                  <td>{item.seatsLeft} / {item.totalSeats}</td>

                  <td>
                    <Badge color={item.isActive ? 'green' : 'gray'}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </Table>
          )}

          <Pagination
            {...query.data.meta}
            basePath="/admin/packages"
            params={{ search, type }}
          />
        </>
      )}
    </>
  );
}
