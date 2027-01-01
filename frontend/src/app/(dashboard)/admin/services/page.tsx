import { Suspense } from 'react';

import { ServicesList } from './services-list';

type Props = {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
};

export default async function ServicesPage({
  searchParams,
}: Props) {
  const params = await searchParams;
  const pageNumber = Number(params.page ?? '1');

  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1;

  return (
    <Suspense fallback={<p>Loading services...</p>}>
      <ServicesList
        search={params.search ?? ''}
        page={page}
      />
    </Suspense>
  );
}
