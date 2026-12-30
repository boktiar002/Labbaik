'use client';

import Link from 'next/link';

import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table } from '@/components/ui/table';
import { EmptyState } from '@/components/ui/empty-state';
import { taka, date } from '@/lib/format';

import {
  PaymentForm,
  type PaymentFormData,
} from './payment-form';

type BookingDetailData = {
  id: number;
  bookingNo: string;
  status: 'ACTIVE' | 'CANCELLED';
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;

  pilgrim: {
    name: string;
  };

  package: {
    name: string;
  };

  payments: {
    id: number;
    receiptNo: string;
    amount: number;
    method: string;
    paidAt: string;
  }[];
};

type Props = {
  booking: BookingDetailData;
  onPayment: (data: PaymentFormData) => Promise<void>;
};

export function BookingDetailView({
  booking,
  onPayment,
}: Props) {
  return (
    <>
      <PageHeader
        title={`Booking ${booking.bookingNo}`}
        subtitle={`${booking.pilgrim.name} · ${booking.package.name}`}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">
            Payment summary
          </h2>

          <div className="space-y-2">
            <p>Total: {taka(booking.totalAmount)}</p>

            <p className="text-green-700">
              Paid: {taka(booking.paidAmount)}
            </p>

            <p className="font-semibold text-red-600">
              Due: {taka(booking.dueAmount)}
            </p>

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
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">
            Record a payment
          </h2>

          {booking.status === 'ACTIVE' &&
          booking.dueAmount > 0 ? (
            <PaymentForm
              bookingId={booking.id}
              due={booking.dueAmount}
              onSubmit={onPayment}
            />
          ) : (
            <p className="text-sm text-gray-500">
              No payment can be recorded.
            </p>
          )}
        </Card>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">
        Payment history
      </h2>

      {booking.payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          text="Recorded payments will appear here."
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