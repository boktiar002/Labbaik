import { Suspense } from 'react';

import { PackagesList } from './packages-list';

type Props = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    type?: string;
  }>;
};

export default async function PackagesPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const number = Number(params.page ?? '1');

  const page =
    Number.isSafeInteger(number) && number > 0
      ? number
      : 1;

  const type =
    params.type === 'HAJJ' || params.type === 'UMRAH'
      ? params.type
      : undefined;

  return (
    <Suspense fallback={<p>Loading packages...</p>}>
      <PackagesList
        page={page}
        search={params.search ?? ''}
        type={type}
      />
    </Suspense>
  );
}
