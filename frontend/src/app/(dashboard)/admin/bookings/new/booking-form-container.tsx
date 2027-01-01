'use client';

import { useRouter } from 'next/navigation';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';
import { UserService } from '@/Resources/User/Services/UserServices';
import { PackageService } from '@/Resources/Package/Services/PackageServices';

import { errorMessage } from '@/config/axios-config';

import type { Paged } from '@/lib/types';

import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

import {
  BookingForm,
  type BookingFormValues,
} from './booking-form';

// Retrieve every page for the selection fields.
async function fetchAll<T>(
  load: (page: number) => Promise<Paged<T>>,
): Promise<T[]> {
  const items: T[] = [];
  let page = 1;

  while (true) {
    const result = await load(page);

    items.push(...result.data);

    if (
      result.data.length === 0 ||
      items.length >= result.meta.total
    ) {
      return items;
    }

    page += 1;
  }
}

export function BookingFormContainer() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const pilgrimsQuery = useQuery({
    queryKey: ['users', 'booking-pilgrims'],

    queryFn: () =>
      fetchAll((page) =>
        UserService.list({
          role: 'PILGRIM',
          page,
          limit: 100,
        }),
      ),
  });

  const packagesQuery = useQuery({
    queryKey: ['packages', 'booking-options'],

    queryFn: () =>
      fetchAll((page) =>
        PackageService.list({
          page,
          limit: 100,
        }),
      ),
  });

  const mutation = useMutation({
    mutationFn: (values: BookingFormValues) =>
      BookingService.create(values),

    onSuccess: async (booking) => {
      toast.success('Booking created successfully');

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['packages'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['payments'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ]);

      router.push(`/admin/bookings/${booking.id}`);
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  async function handleCreate(
    values: BookingFormValues,
  ) {
    try {
      await mutation.mutateAsync(values);
    } catch {
      // The mutation displays the API error.
    }
  }

  if (
    pilgrimsQuery.isPending ||
    packagesQuery.isPending
  ) {
    return <p role="status">Loading booking options...</p>;
  }

  if (
    pilgrimsQuery.isError ||
    packagesQuery.isError
  ) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            pilgrimsQuery.error ?? packagesQuery.error,
          )}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void pilgrimsQuery.refetch();
            void packagesQuery.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  const pilgrims = pilgrimsQuery.data;

  const packages = packagesQuery.data.filter(
    (item) => item.isActive && item.seatsLeft > 0,
  );

  return (
    <>
      <PageHeader title="Create Booking" />

      {pilgrims.length === 0 ||
      packages.length === 0 ? (
        <EmptyState
          title="Booking options unavailable"
          text="Register a pilgrim and ensure an active package has available seats."
        />
      ) : (
        <>
          {mutation.isError && (
            <p
              role="alert"
              className="mb-4 text-sm text-red-700"
            >
              {errorMessage(mutation.error)}
            </p>
          )}

          <BookingForm
            pilgrims={pilgrims}
            packages={packages}
            onSubmit={handleCreate}
          />
        </>
      )}
    </>
  );
}