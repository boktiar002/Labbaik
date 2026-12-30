import { TripContainer } from './trip-container';

type Props = {
  searchParams: Promise<{
    bookingId?: string;
    itineraryPage?: string;
    announcementPage?: string;
  }>;
};

function positiveInteger(
  value: string | undefined,
  fallback: number,
) {
  const number = Number(value ?? fallback);

  return Number.isSafeInteger(number) && number > 0
    ? number
    : fallback;
}

export default async function PilgrimTripPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const bookingId = positiveInteger(
    params.bookingId,
    0,
  );

  const itineraryPage = positiveInteger(
    params.itineraryPage,
    1,
  );

  const announcementPage = positiveInteger(
    params.announcementPage,
    1,
  );

  return (
    <TripContainer
      requestedBookingId={bookingId || null}
      itineraryPage={itineraryPage}
      announcementPage={announcementPage}
    />
  );
}