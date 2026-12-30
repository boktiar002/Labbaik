import Link from 'next/link';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { date } from '@/lib/format';

type Props = {
  bookings: {
    id: number;
    bookingNo: string;
    packageName: string;
  }[];

  selectedBookingId: number | null;

  itinerary: {
    id: number;
    dayNo: number;
    date: string;
    time: string;
    title: string;
    location: string;
    notes: string | null;
  }[];

  announcements: {
    id: number;
    title: string;
    message: string;
    createdAt: string;
  }[];

  itineraryPagination?: ReactNode;
  announcementPagination?: ReactNode;
};

export function TripView({
  bookings,
  selectedBookingId,
  itinerary,
  announcements,
  itineraryPagination,
  announcementPagination,
}: Props) {
  const selectedBooking = bookings.find(
    (booking) => booking.id === selectedBookingId,
  );

  return (
    <>
      <PageHeader
        title="Trip Updates"
        subtitle="View your travel schedule and group announcements."
      />

      {bookings.length === 0 ? (
        <EmptyState
          title="No active trips"
          text="Your trip information will appear when you have an active booking."
        />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {bookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/pilgrim/trip?bookingId=${booking.id}`}
                className={`rounded-lg px-4 py-2 text-sm ${
                  selectedBookingId === booking.id
                    ? 'bg-emerald-800 text-white'
                    : 'border bg-white'
                }`}
              >
                {booking.packageName} ({booking.bookingNo})
              </Link>
            ))}
          </div>

          {!selectedBooking ? (
            <EmptyState
              title="Select a trip"
              text="Choose an active booking to view its updates."
            />
          ) : (
            <>
              <h2 className="mb-4 text-lg font-semibold">
                Trip itinerary
              </h2>

              {itinerary.length === 0 ? (
                <EmptyState
                  title="No itinerary available"
                  text="Scheduled activities will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {itinerary.map((item) => (
                    <Card key={item.id}>
                      <Badge color="green">
                        Day {item.dayNo}
                      </Badge>

                      <h3 className="mt-3 font-semibold">
                        {item.title}
                      </h3>

                      <div className="mt-2 space-y-1 text-sm">
                        <p>
                          {date(item.date)} at {item.time.slice(0, 5)}
                        </p>

                        <p>Location: {item.location}</p>

                        {item.notes && (
                          <p className="text-gray-600">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {itineraryPagination}

              <h2 className="mb-4 mt-8 text-lg font-semibold">
                Announcements
              </h2>

              {announcements.length === 0 ? (
                <EmptyState
                  title="No announcements"
                  text="New group announcements will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {announcements.map((item) => (
                    <Card key={item.id}>
                      <h3 className="font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {date(item.createdAt)}
                      </p>

                      <p className="mt-4 whitespace-pre-wrap text-sm">
                        {item.message}
                      </p>
                    </Card>
                  ))}
                </div>
              )}

              {announcementPagination}
            </>
          )}
        </>
      )}
    </>
  );
}