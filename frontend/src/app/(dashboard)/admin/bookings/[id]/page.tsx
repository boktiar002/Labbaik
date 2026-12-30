import { notFound } from 'next/navigation';

import { BookingDetailContainer } from './booking-detail-container';

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function BookingDetailPage({
  params,
}: Props) {
  const { id } = await params;

  const bookingId = Number(id);

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId <= 0
  ) {
    notFound();
  }

  return (
    <BookingDetailContainer id={bookingId} />
  );
}