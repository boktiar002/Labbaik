'use client';

import { useQuery } from '@tanstack/react-query';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';
import { PackageService } from '@/Resources/Package/Services/PackageServices';

import { errorMessage } from '@/config/axios-config';

import { Button } from '@/components/ui/button';

import { PilgrimsView } from './pilgrims-view';

type Props = {
  packageId: number;
  page: number;
  search: string;
};

export function PilgrimsContainer({
  packageId,
  page,
  search,
}: Props) {
  const packageQuery = useQuery({
    queryKey: ['packages', packageId],

    queryFn: () =>
      PackageService.get(packageId),
  });

  const bookingsQuery = useQuery({
    queryKey: [
      'bookings',
      'leader',
      { packageId, page, search },
    ],

    queryFn: () =>
      BookingService.list({
        packageId,
        page,
        limit: 10,
        search,
      }),
  });

  if (
    packageQuery.isPending ||
    bookingsQuery.isPending
  ) {
    return <p role="status">Loading pilgrims...</p>;
  }

  if (
    packageQuery.isError ||
    bookingsQuery.isError
  ) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            packageQuery.error ?? bookingsQuery.error,
          )}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void packageQuery.refetch();
            void bookingsQuery.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <PilgrimsView
      packageId={packageId}
      packageName={packageQuery.data.name}
      search={search}
      bookings={bookingsQuery.data.data}
      meta={bookingsQuery.data.meta}
    />
  );
}