import { notFound } from 'next/navigation';

import { requireRole } from '@/lib/session';

import {
  serverGet,
  ApiError,
} from '@/config/server-api';

import type { Booking } from '@/lib/types';

import { PilgrimBookingDetailView } from './booking-detail-view';

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PilgrimBookingDetailPage({
  params,
}: Props) {
  await requireRole('PILGRIM');

  const { id } = await params;
  const bookingId = Number(id);

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId <= 0
  ) {
    notFound();
  }

  const booking = await serverGet<Booking>(
    `/bookings/${bookingId}`,
  ).catch((error: unknown) => {
    if (
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404)
    ) {
      notFound();
    }

    throw error;
  });

  return (
    <PilgrimBookingDetailView booking={booking} />
  );
}
