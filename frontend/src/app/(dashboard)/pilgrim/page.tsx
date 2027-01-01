import { requireRole } from '@/lib/session';
import { serverGet } from '@/config/server-api';

import type {
  Booking,
  Paged,
} from '@/lib/types';

import { PilgrimDashboardView } from './pilgrim-dashboard-view';

type Props = {
  searchParams: Promise<{
    page?: string;
  }>;
};

export default async function PilgrimDashboardPage({
  searchParams,
}: Props) {
  await requireRole('PILGRIM');

  const params = await searchParams;

  const pageNumber = Number(params.page ?? '1');

  const page =
    Number.isSafeInteger(pageNumber) &&
    pageNumber > 0
      ? pageNumber
      : 1;

  const result = await serverGet<Paged<Booking>>(
    `/bookings?page=${page}&limit=10`,
  );

  return (
    <PilgrimDashboardView
      bookings={result.data}
      meta={result.meta}
    />
  );
}