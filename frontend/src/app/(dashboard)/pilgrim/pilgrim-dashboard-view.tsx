import Link from 'next/link';

import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { taka, date } from '@/lib/format';

type BookingSummary = {
  id: number;
  bookingNo: string;
  status: 'ACTIVE' | 'CANCELLED';
  visaStatus: 'NOT_APPLIED' | 'APPLIED' | 'APPROVED' | 'REJECTED';
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;

  package: {
    name: string;
    type: 'HAJJ' | 'UMRAH';
    departureDate: string;
    returnDate: string;
  };
};

type Props = {
  bookings: BookingSummary[];

  meta: {
    page: number;
    limit: number;
    total: number;
  };
};

const visaColors = {
  NOT_APPLIED: 'gray',
  APPLIED: 'yellow',
  APPROVED: 'green',
  REJECTED: 'red',
} as const;

export function PilgrimDashboardView({
  bookings,
  meta,
}: Props) {
  return (
    <>
      <PageHeader
        title="My Bookings"
        subtitle="View your pilgrimage packages and payment status."
      />

      {bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          text="Your registered pilgrimage bookings will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">
                    {booking.package.name}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {booking.bookingNo}
                  </p>
                </div>

                <Badge
                  color={
                    booking.status === 'ACTIVE'
                      ? 'green'
                      : 'gray'
                  }
                >
                  {booking.status}
                </Badge>
              </div>

              <div className="my-4 space-y-2 text-sm">
                <p>
                  Package type: {booking.package.type}
                </p>

                <p>
                  Departure: {date(booking.package.departureDate)}
                </p>

                <p>
                  Return: {date(booking.package.returnDate)}
                </p>

                <p>Total: {taka(booking.totalAmount)}</p>

                <p className="text-green-700">
                  Paid: {taka(booking.paidAmount)}
                </p>

                <p className="text-red-600">
                  Due: {taka(booking.dueAmount)}
                </p>

                <div className="flex items-center gap-2">
                  <span>Visa:</span>

                  <Badge color={visaColors[booking.visaStatus]}>
                    {booking.visaStatus.replaceAll('_', ' ')}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/pilgrim/bookings/${booking.id}`}
                  className="rounded-lg bg-emerald-800 px-3 py-2 text-sm text-white"
                >
                  View details
                </Link>

                {booking.status === 'ACTIVE' && (
                  <Link
                    href={`/pilgrim/trip?bookingId=${booking.id}`}
                    className="rounded-lg border px-3 py-2 text-sm"
                  >
                    Trip updates
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Pagination
        {...meta}
        basePath="/pilgrim"
        params={{}}
      />
    </>
  );
}