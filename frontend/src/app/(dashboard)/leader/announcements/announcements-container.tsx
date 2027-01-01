'use client';

import { useRouter } from 'next/navigation';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { AnnouncementService } from '@/Resources/Announcement/Services/AnnouncementServices';
import { PackageService } from '@/Resources/Package/Services/PackageServices';

import { errorMessage } from '@/config/axios-config';

import type { Package } from '@/lib/types';

import { Button } from '@/components/ui/button';

import { AnnouncementsView } from './announcements-view';
import type { AnnouncementFormValues } from './announcement-form';

type Props = {
  selectedPackageId: number | null;
  page: number;
};

type Action =
  | {
      type: 'create';
      packageId: number;
      values: AnnouncementFormValues;
    }
  | {
      type: 'update';
      id: number;
      values: AnnouncementFormValues;
    }
  | {
      type: 'delete';
      id: number;
    };

async function loadPackages(): Promise<Package[]> {
  const packages: Package[] = [];
  let page = 1;

  while (true) {
    const result = await PackageService.list({
      mine: true,
      page,
      limit: 100,
    });

    packages.push(...result.data);

    if (
      result.data.length === 0 ||
      packages.length >= result.meta.total
    ) {
      return packages;
    }

    page += 1;
  }
}

export function AnnouncementsContainer({
  selectedPackageId,
  page,
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const packagesQuery = useQuery({
    queryKey: ['packages', 'leader-announcements'],

    queryFn: loadPackages,
  });

  const packages = packagesQuery.data ?? [];

  const activePackageId = packages.some(
    (item) => item.id === selectedPackageId,
  )
    ? selectedPackageId
    : null;

  const announcementsQuery = useQuery({
    queryKey: [
      'announcements',
      activePackageId,
      { page },
    ],

    enabled: activePackageId !== null,

    queryFn: () => {
      if (activePackageId === null) {
        throw new Error('Select a package');
      }

      return AnnouncementService.list({
        packageId: activePackageId,
        page,
        limit: 10,
      });
    },
  });

  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      switch (action.type) {
        case 'create':
          await AnnouncementService.create({
            packageId: action.packageId,
            ...action.values,
          });
          break;

        case 'update':
          await AnnouncementService.update(
            action.id,
            action.values,
          );
          break;

        case 'delete':
          await AnnouncementService.remove(action.id);
          break;
      }
    },

    onSuccess: async (_, action) => {
      await queryClient.invalidateQueries({
        queryKey: ['announcements'],
      });

      const messages = {
        create: 'Announcement published successfully',
        update: 'Announcement updated successfully',
        delete: 'Announcement deleted successfully',
      };

      toast.success(messages[action.type]);
    },
  });

  async function runAction(action: Action) {
    try {
      await mutation.mutateAsync(action);
    } catch (error) {
      const message = errorMessage(error);

      toast.error(message);

      throw new Error(message);
    }
  }

  function changePackage(id: number | null) {
    if (id === null) {
      router.replace('/leader/announcements');
      return;
    }

    router.replace(
      `/leader/announcements?packageId=${id}&page=1`,
    );
  }

  if (packagesQuery.isPending) {
    return <p role="status">Loading packages...</p>;
  }

  if (
    packagesQuery.isError ||
    (
      activePackageId !== null &&
      announcementsQuery.isError
    )
  ) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            packagesQuery.error ??
              announcementsQuery.error,
          )}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void packagesQuery.refetch();

            if (activePackageId !== null) {
              void announcementsQuery.refetch();
            }
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (
    activePackageId !== null &&
    announcementsQuery.isPending
  ) {
    return (
      <p role="status">
        Loading announcements...
      </p>
    );
  }

  return (
    <AnnouncementsView
      packages={packages}
      selectedPackageId={activePackageId}
      announcements={
        announcementsQuery.data?.data ?? []
      }
      meta={
        announcementsQuery.data?.meta ?? {
          page: 1,
          limit: 10,
          total: 0,
        }
      }
      onPackageChange={changePackage}
      onCreate={(packageId, values) =>
        runAction({
          type: 'create',
          packageId,
          values,
        })
      }
      onUpdate={(id, values) =>
        runAction({
          type: 'update',
          id,
          values,
        })
      }
      onDelete={(id) =>
        runAction({
          type: 'delete',
          id,
        })
      }
    />
  );
}