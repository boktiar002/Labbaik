'use client';

import { useRouter } from 'next/navigation';

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { PackageService } from '@/Resources/Package/Services/PackageServices';
import { ServiceService } from '@/Resources/Service/Services/ServiceServices';
import { UserService } from '@/Resources/User/Services/UserServices';

import { errorMessage } from '@/config/axios-config';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';

import type {
  Paged,
  PackageInput,
} from '@/lib/types';

import { PackageForm } from './package-form';

async function fetchAll<T>(
  fetchPage: (page: number) => Promise<Paged<T>>,
) {
  const first = await fetchPage(1);
  const records = [...first.data];

  const pages = Math.ceil(
    first.meta.total / first.meta.limit,
  );

  for (let page = 2; page <= pages; page++) {
    const result = await fetchPage(page);
    records.push(...result.data);
  }

  return records;
}

export function PackageEditor({
  packageId,
}: {
  packageId?: number;
}) {
  const router = useRouter();
  const client = useQueryClient();

  const services = useQuery({
    queryKey: ['services', 'options'],

    queryFn: () =>
      fetchAll((page) =>
        ServiceService.list({ page, limit: 100 }),
      ),
  });

  const leaders = useQuery({
    queryKey: ['users', 'options', 'LEADER'],

    queryFn: () =>
      fetchAll((page) =>
        UserService.list({
          page,
          limit: 100,
          role: 'LEADER',
        }),
      ),
  });

  const details = useQuery({
    queryKey: ['packages', 'detail', packageId],
    enabled: packageId !== undefined,

    queryFn: () => {
      if (packageId === undefined) {
        throw new Error('Package ID required');
      }

      return PackageService.get(packageId);
    },
  });

  const mutation = useMutation({
    mutationFn: (values: PackageInput) =>
      packageId !== undefined
        ? PackageService.update(packageId, values)
        : PackageService.create(values),

    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ['packages'],
      });
    },
  });

  async function submit(values: PackageInput) {
    try {
      const saved = await mutation.mutateAsync(values);

      toast.success(
        packageId ? 'Package updated' : 'Package created',
      );

      router.push(`/admin/packages/${saved.id}`);
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  const failed =
    services.isError ||
    leaders.isError ||
    (packageId !== undefined && details.isError);

  if (failed) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            services.error ??
            leaders.error ??
            details.error,
          )}
        </p>

        <Button
          onClick={() => {
            void services.refetch();
            void leaders.refetch();

            if (packageId !== undefined) {
              void details.refetch();
            }
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (
    !services.data ||
    !leaders.data ||
    (packageId !== undefined && !details.data)
  ) {
    return (
      <p role="status">Loading package form...</p>
    );
  }

  return (
    <>
      <PageHeader
        title={packageId ? 'Edit package' : 'Add package'}
      />

      <PackageForm
        key={packageId ?? 'create'}
        initial={details.data}
        services={services.data}
        leaders={leaders.data}
        onSubmit={submit}
      />
    </>
  );
}
