import Link from 'next/link';

import { requireRole } from '@/lib/session';
import { serverGet } from '@/config/server-api';

import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';

import { taka } from '@/lib/format';

import type { AdminStats } from '@/lib/types';

export default async function AdminDashboard() {
  await requireRole('ADMIN');

  const stats = await serverGet<AdminStats>(
    '/dashboard/stats',
  );

  const items = [
    {
      label: 'Active bookings',
      value: stats.activeBookings,
    },
    {
      label: 'Available seats',
      value: stats.seatsLeft,
    },
    {
      label: 'Collected this month',
      value: taka(stats.collectedThisMonth),
    },
    {
      label: 'Outstanding payments',
      value: taka(stats.totalDue),
    },
  ];

  return (
    <>
      <PageHeader title="Administrator Dashboard" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <p className="text-sm text-gray-500">
              {item.label}
            </p>

            <p className="mt-3 text-2xl font-bold text-emerald-900">
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/packages/new"
          className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white"
        >
          Create package
        </Link>

        <Link
          href="/admin/bookings/new"
          className="rounded-lg border bg-white px-4 py-3 text-sm font-semibold"
        >
          Create booking
        </Link>
      </div>
    </>
  );
}
