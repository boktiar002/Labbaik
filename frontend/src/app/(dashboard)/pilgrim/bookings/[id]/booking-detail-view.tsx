import Link from 'next/link';

import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table } from '@/components/ui/table';
import { EmptyState } from '@/components/ui/empty-state';
import { taka, date } from '@/lib/format';

type VisaStatus =
  | 'NOT_APPLIED'
  | 'APPLIED'
  | 'APPROVED'
  | 'REJECTED';

type Props = {
  booking: {
    id: number;
    bookingNo: string;
    status: 'ACTIVE' | 'CANCELLED';
    visaStatus: VisaStatus;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;

    package: {
      name: string;
      type: 'HAJJ' | 'UMRAH';
      departureDate: string;
      returnDate: string;
    };

    payments: {
      id: number;
      receiptNo: string;
      amount: number;
      method: string;
      paidAt: string;
    }[];
  };
};

const visaColors = {
  NOT_APPLIED: 'gray',
  APPLIED: 'yellow',
  APPROVED: 'green',
  REJECTED: 'red',
} as const;

export function PilgrimBookingDetailView({
  booking,
}: Props) {
  return (
    <>
      <PageHeader
        title={`Booking ${booking.bookingNo}`}
        subtitle={booking.package.name}
        action={
          <Link
            href="/pilgrim"
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Back to bookings
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">
            Package information
          </h2>

          <div className="space-y-3 text-sm">
            <p>Package: {booking.package.name}</p>

            <p>Type: {booking.package.type}</p>

            <p>
              Departure: {date(booking.package.departureDate)}
            </p>

            <p>
              Return: {date(booking.package.returnDate)}
            </p>

            <div className="flex items-center gap-2">
              <span>Booking status:</span>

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

            <div className="flex items-center gap-2">
              <span>Visa status:</span>

              <Badge color={visaColors[booking.visaStatus]}>
                {booking.visaStatus.replaceAll('_', ' ')}
              </Badge>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">
            Payment summary
          </h2>

          <div className="space-y-3">
            <p>Total amount: {taka(booking.totalAmount)}</p>

            <p className="text-green-700">
              Paid amount: {taka(booking.paidAmount)}
            </p>

            <p className="font-bold text-red-600">
              Outstanding balance: {taka(booking.dueAmount)}
            </p>
          </div>

          {booking.status === 'ACTIVE' && (
            <div className="mt-4">
              <Link
                href={`/pilgrim/trip?bookingId=${booking.id}`}
                className="font-semibold text-emerald-800"
              >
                View trip updates
              </Link>
            </div>
          )}
        </Card>
      </div>

      <h2 className="mb-4 mt-8 text-lg font-semibold">
        Payment history
      </h2>

      {booking.payments.length === 0 ? (
        <EmptyState
          title="No payments recorded"
          text="Your payment receipts will appear here."
        />
      ) : (
        <Table
          head={[
            'Receipt',
            'Date',
            'Method',
            'Amount',
            'Action',
          ]}
        >
          {booking.payments.map((payment) => (
            <tr key={payment.id}>
              <td>{payment.receiptNo}</td>

              <td>{date(payment.paidAt)}</td>

              <td>{payment.method}</td>

              <td>{taka(payment.amount)}</td>

              <td>
                <Link
                  href={`/receipts/${payment.id}`}
                  className="font-semibold text-emerald-800"
                >
                  View receipt
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}