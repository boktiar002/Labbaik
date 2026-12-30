'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { SearchBar } from '@/components/ui/search-bar';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { Table } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { taka } from '@/lib/format';

type BookingStatus = 'ACTIVE' | 'CANCELLED';

type BookingRow = {
  id: number;
  bookingNo: string;
  pilgrim: { name: string };
  package: { name: string };
  dueAmount: number;
  status: BookingStatus;
};

type Result =
  | { state: 'loading' }
  | {
      state: 'error';
      message: string;
      retry: () => void;
    }
  | {
      state: 'success';
      data: BookingRow[];
      meta: {
        page: number;
        limit: number;
        total: number;
      };
    };

type Props = {
  search: string;
  status?: BookingStatus;
  result: Result;
};

export function BookingListView({
  search,
  status,
  result,
}: Props) {
  function filterHref(value?: BookingStatus) {
    const params = new URLSearchParams({
      search,
      page: '1',
    });

    if (value) {
      params.set('status', value);
    }

    return `/admin/bookings?${params.toString()}`;
  }

  const filters = [
    { label: 'All', value: undefined },
    { label: 'Active', value: 'ACTIVE' as const },
    { label: 'Cancelled', value: 'CANCELLED' as const },
  ];

  return (
    <>
      <PageHeader
        title="Bookings"
        action={
          <Link
            href="/admin/bookings/new"
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white"
          >
            New booking
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.label}
            href={filterHref(filter.value)}
            className={`rounded-lg px-4 py-2 text-sm ${
              status === filter.value
                ? 'bg-emerald-800 text-white'
                : 'border bg-white text-gray-700'
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <div className="mb-4">
        <SearchBar placeholder="Search bookings" />
      </div>

      {result.state === 'loading' && (
        <p role="status">Loading bookings...</p>
      )}

      {result.state === 'error' && (
        <div role="alert" className="space-y-3 text-red-700">
          <p>{result.message}</p>

          <Button
            variant="secondary"
            type="button"
            onClick={result.retry}
          >
            Retry
          </Button>
        </div>
      )}

      {result.state === 'success' && (
        <>
          {result.data.length === 0 ? (
            <EmptyState
              title="No bookings found"
              text="Try changing your search or filters."
            />
          ) : (
            <Table
              head={[
                'Booking',
                'Pilgrim',
                'Package',
                'Due amount',
                'Status',
              ]}
            >
              {result.data.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <Link
                      href={`/admin/bookings/${booking.id}`}
                      className="font-semibold text-emerald-800"
                    >
                      {booking.bookingNo}
                    </Link>
                  </td>

                  <td>{booking.pilgrim.name}</td>

                  <td>{booking.package.name}</td>

                  <td>{taka(booking.dueAmount)}</td>

                  <td>
                    <Badge
                      color={
                        booking.status === 'ACTIVE'
                          ? 'green'
                          : 'gray'
                      }
                    >
                      {booking.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </Table>
          )}

          <Pagination
            {...result.meta}
            basePath="/admin/bookings"
            params={{ search, status }}
          />
        </>
      )}
    </>
  );
}