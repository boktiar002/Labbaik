import { notFound } from 'next/navigation';

import { ItineraryContainer } from './itinerary-container';

type Props = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    page?: string;
  }>;
};

export default async function ItineraryPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;

  const packageId = Number(id);

  if (
    !Number.isSafeInteger(packageId) ||
    packageId <= 0
  ) {
    notFound();
  }

  const query = await searchParams;

  const pageNumber = Number(query.page ?? '1');

  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1;

  return (
    <ItineraryContainer
      packageId={packageId}
      page={page}
    />
  );
}