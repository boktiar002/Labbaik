'use client';

import { useQuery } from '@tanstack/react-query';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';
import { errorMessage } from '@/config/axios-config';

import { BookingListView } from './booking-list';

type Props = {
  page: number;
  search: string;
  status?: 'ACTIVE' | 'CANCELLED';
};

export function BookingListContainer({
  page,
  search,
  status,
}: Props) {
  const query = useQuery({
    queryKey: [
      'bookings',
      { page, search, status },
    ],

    queryFn: () =>
      BookingService.list({
        page,
        limit: 10,
        search,
        status,
      }),
  });

  if (query.isPending) {
    return (
      <BookingListView
        search={search}
        status={status}
        result={{ state: 'loading' }}
      />
    );
  }

  if (query.isError) {
    return (
      <BookingListView
        search={search}
        status={status}
        result={{
          state: 'error',
          message: errorMessage(query.error),
          retry: () => {
            void query.refetch();
          },
        }}
      />
    );
  }

  return (
    <BookingListView
      search={search}
      status={status}
      result={{
        state: 'success',
        data: query.data.data,
        meta: query.data.meta,
      }}
    />
  );
}