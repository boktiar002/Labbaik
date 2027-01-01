'use client';

import Link from 'next/link';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { PackageService } from '@/Resources/Package/Services/PackageServices';
import { errorMessage } from '@/config/axios-config';

import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { taka, date } from '@/lib/format';

export default function PackageDetailPage() {
  const params = useParams<{ id: string }>();
  const packageId = Number(params.id);

  const router = useRouter();
  const client = useQueryClient();

  const validId =
    Number.isSafeInteger(packageId) &&
    packageId > 0;

  const query = useQuery({
    queryKey: ['packages', 'detail', packageId],
    queryFn: () => PackageService.get(packageId),
    enabled: validId,
  });

  const deletion = useMutation({
    mutationFn: () => PackageService.remove(packageId),

    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ['packages'],
      });

      toast.success('Package deleted');

      router.push('/admin/packages');
      router.refresh();
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  if (!validId) {
    return <p>Invalid package ID.</p>;
  }

  if (query.isPending) {
    return <p role="status">Loading package...</p>;
  }

  if (query.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(query.error)}
        </p>

        <Button onClick={() => query.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const item = query.data;

  return (
    <>
      <PageHeader
        title={item.name}
        subtitle={item.code}
        action={
          <Link
            href={`/admin/packages/${item.id}/edit`}
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm text-white"
          >
            Edit package
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">
            Package details
          </h2>

          <dl className="space-y-3 text-sm">
            <div>Type: {item.type}</div>

            <div>Price: {taka(item.price)}</div>

            <div>
              Departure: {date(item.departureDate)}
            </div>

            <div>
              Return: {date(item.returnDate)}
            </div>

            <div>
              Group leader: {item.leader?.name ?? 'Not assigned'}
            </div>

            <Badge color={item.isActive ? 'green' : 'gray'}>
              {item.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </dl>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">
            Seat availability
          </h2>

          <div className="space-y-3">
            <p>Total seats: {item.totalSeats}</p>
            <p>Booked seats: {item.bookedSeats}</p>

            <p className="text-xl font-bold text-emerald-800">
              Available: {item.seatsLeft}
            </p>

            <progress
              value={item.bookedSeats}
              max={item.totalSeats}
              className="w-full"
            />
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <h2 className="mb-4 font-semibold">
            Included services
          </h2>

          {(item.services?.length ?? 0) === 0 ? (
            <p>No services assigned.</p>
          ) : (
            <ul className="space-y-2">
              {item.services?.map((service) => (
                <li
                  key={service.id}
                  className="rounded-lg border p-3"
                >
                  <p className="font-medium">
                    {service.name}
                  </p>

                  {service.description && (
                    <p className="text-sm text-gray-500">
                      {service.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/packages"
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Back to packages
        </Link>

        <Button
          type="button"
          variant="danger"
          disabled={
            deletion.isPending ||
            item.bookedSeats > 0
          }
          onClick={() => {
            if (window.confirm('Delete this package?')) {
              deletion.mutate();
            }
          }}
        >
          {deletion.isPending
            ? 'Deleting...'
            : 'Delete package'}
        </Button>
      </div>

      {item.bookedSeats > 0 && (
        <p className="mt-2 text-sm text-gray-500">
          Packages with active bookings cannot be deleted.
        </p>
      )}
    </>
  );
}
