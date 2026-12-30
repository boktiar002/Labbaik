import Link from 'next/link';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { date } from '@/lib/format';

type Props = {
  stats: {
    myGroups: number;
    pilgrims: number;
    visasApproved: number;
  };

  packages: {
    id: number;
    code: string;
    name: string;
    type: 'HAJJ' | 'UMRAH';
    departureDate: string;
    returnDate: string;
    bookedSeats: number;
  }[];
};

export function LeaderDashboardView({
  stats,
  packages,
}: Props) {
  const statistics = [
    {
      label: 'Assigned groups',
      value: stats.myGroups,
    },
    {
      label: 'Pilgrims',
      value: stats.pilgrims,
    },
    {
      label: 'Approved visas',
      value: stats.visasApproved,
    },
  ];

  return (
    <>
      <PageHeader
        title="Group Leader Dashboard"
        subtitle="Manage your assigned pilgrimage groups."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statistics.map((item) => (
          <Card key={item.label}>
            <p className="text-sm text-gray-500">
              {item.label}
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-800">
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      <h2 className="mb-4 mt-8 text-lg font-semibold">
        Assigned packages
      </h2>

      {packages.length === 0 ? (
        <EmptyState
          title="No assigned packages"
          text="Your assigned pilgrimage groups will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">
                    {item.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {item.code}
                  </p>
                </div>

                <Badge color="green">{item.type}</Badge>
              </div>

              <div className="my-4 space-y-2 text-sm">
                <p>Departure: {date(item.departureDate)}</p>

                <p>Return: {date(item.returnDate)}</p>

                <p>Pilgrims: {item.bookedSeats}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/leader/packages/${item.id}/pilgrims`}
                  className="rounded-lg bg-emerald-800 px-3 py-2 text-sm text-white"
                >
                  View pilgrims
                </Link>

                <Link
                  href={`/leader/packages/${item.id}/itinerary`}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  Itinerary
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}