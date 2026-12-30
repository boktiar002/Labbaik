'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';
import { ItineraryService } from '@/Resources/Itinerary/Services/ItineraryServices';
import { AnnouncementService } from '@/Resources/Announcement/Services/AnnouncementServices';

import { errorMessage } from '@/config/axios-config';

import type { Booking } from '@/lib/types';

import { Button } from '@/components/ui/button';

import { TripView } from './trip-view';

type Props = {
  requestedBookingId: number | null;
  itineraryPage: number;
  announcementPage: number;
};

type Meta = {
  page: number;
  limit: number;
  total: number;
};

type PaginationProps = {
  meta: Meta;
  bookingId: number;
  itineraryPage: number;
  announcementPage: number;
  section: 'itineraryPage' | 'announcementPage';
};

async function loadActiveBookings(): Promise<Booking[]> {
  const bookings: Booking[] = [];
  let page = 1;

  while (true) {
    const result = await BookingService.list({
      status: 'ACTIVE',
      page,
      limit: 100,
    });

    bookings.push(...result.data);

    if (
      result.data.length === 0 ||
      bookings.length >= result.meta.total
    ) {
      return bookings;
    }

    page += 1;
  }
}

function TripPagination({
  meta,
  bookingId,
  itineraryPage,
  announcementPage,
  section,
}: PaginationProps) {
  const pages = Math.max(
    1,
    Math.ceil(meta.total / meta.limit),
  );

  if (pages <= 1 && meta.page <= 1) {
    return null;
  }

  function href(targetPage: number) {
    const params = new URLSearchParams({
      bookingId: String(bookingId),
      itineraryPage: String(itineraryPage),
      announcementPage: String(announcementPage),
    });

    params.set(section, String(targetPage));

    return `/pilgrim/trip?${params.toString()}`;
  }

  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span>
        Page {meta.page} of {pages}
      </span>

      <div className="flex gap-2">
        {meta.page > 1 && (
          <Link
            href={href(meta.page - 1)}
            className="rounded border px-3 py-1"
          >
            Prev
          </Link>
        )}

        {meta.page < pages && (
          <Link
            href={href(meta.page + 1)}
            className="rounded border px-3 py-1"
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
}

export function TripContainer({
  requestedBookingId,
  itineraryPage,
  announcementPage,
}: Props) {
  const bookingsQuery = useQuery({
    queryKey: [
      'bookings',
      'pilgrim-active-trips',
    ],

    queryFn: loadActiveBookings,
  });

  const bookings = bookingsQuery.data ?? [];

  const selectedBooking =
    requestedBookingId === null
      ? bookings[0]
      : bookings.find(
          (item) => item.id === requestedBookingId,
        );

  const selectedBookingId =
    selectedBooking?.id ?? null;

  const packageId =
    selectedBooking?.packageId ?? null;

  const itineraryQuery = useQuery({
    queryKey: [
      'itinerary',
      packageId,
      { page: itineraryPage },
    ],

    enabled: packageId !== null,

    queryFn: () => {
      if (packageId === null) {
        throw new Error('Select a trip');
      }

      return ItineraryService.list({
        packageId,
        page: itineraryPage,
        limit: 10,
      });
    },
  });

  const announcementsQuery = useQuery({
    queryKey: [
      'announcements',
      packageId,
      { page: announcementPage },
    ],

    enabled: packageId !== null,

    queryFn: () => {
      if (packageId === null) {
        throw new Error('Select a trip');
      }

      return AnnouncementService.list({
        packageId,
        page: announcementPage,
        limit: 10,
      });
    },
  });

  if (bookingsQuery.isPending) {
    return <p role="status">Loading trips...</p>;
  }

  if (
    bookingsQuery.isError ||
    (
      packageId !== null &&
      (
        itineraryQuery.isError ||
        announcementsQuery.isError
      )
    )
  ) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            bookingsQuery.error ??
              itineraryQuery.error ??
              announcementsQuery.error,
          )}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void bookingsQuery.refetch();

            if (packageId !== null) {
              void itineraryQuery.refetch();
              void announcementsQuery.refetch();
            }
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (
    packageId !== null &&
    (
      itineraryQuery.isPending ||
      announcementsQuery.isPending
    )
  ) {
    return (
      <p role="status">Loading trip updates...</p>
    );
  }

  return (
    <TripView
      bookings={bookings.map((booking) => ({
        id: booking.id,
        bookingNo: booking.bookingNo,
        packageName: booking.package.name,
      }))}
      selectedBookingId={selectedBookingId}
      itinerary={
        itineraryQuery.data?.data ?? []
      }
      announcements={
        announcementsQuery.data?.data ?? []
      }
      itineraryPagination={
        selectedBookingId !== null &&
        itineraryQuery.data ? (
          <TripPagination
            meta={itineraryQuery.data.meta}
            bookingId={selectedBookingId}
            itineraryPage={itineraryPage}
            announcementPage={announcementPage}
            section="itineraryPage"
          />
        ) : undefined
      }
      announcementPagination={
        selectedBookingId !== null &&
        announcementsQuery.data ? (
          <TripPagination
            meta={announcementsQuery.data.meta}
            bookingId={selectedBookingId}
            itineraryPage={itineraryPage}
            announcementPage={announcementPage}
            section="announcementPage"
          />
        ) : undefined
      }
    />
  );
}