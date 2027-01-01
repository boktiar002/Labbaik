import { Suspense } from 'react';
import { notFound } from 'next/navigation';

import { PilgrimsContainer } from './pilgrims-container';

type Props = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    page?: string;
    search?: string;
  }>;
};

export default async function PilgrimsPage({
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

  const search =
    typeof query.search === 'string'
      ? query.search
      : '';

  return (
    <Suspense fallback={<p>Loading pilgrims...</p>}>
      <PilgrimsContainer
        packageId={packageId}
        page={page}
        search={search}
      />
    </Suspense>
  );
}