import { Suspense } from 'react';

import { BookingListContainer } from './booking-list-container';

type Props = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
  }>;
};

export default async function BookingsPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const pageNumber = Number(params.page ?? '1');

  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1;

  const search =
    typeof params.search === 'string'
      ? params.search
      : '';

  const status =
    params.status === 'ACTIVE' ||
    params.status === 'CANCELLED'
      ? params.status
      : undefined;

  return (
    <Suspense fallback={<p>Loading bookings...</p>}>
      <BookingListContainer
        page={page}
        search={search}
        status={status}
      />
    </Suspense>
  );
}