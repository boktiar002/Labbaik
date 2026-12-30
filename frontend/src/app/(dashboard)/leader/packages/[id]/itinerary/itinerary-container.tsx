'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { ItineraryService } from '@/Resources/Itinerary/Services/ItineraryServices';
import { PackageService } from '@/Resources/Package/Services/PackageServices';

import { errorMessage } from '@/config/axios-config';
import { Button } from '@/components/ui/button';

import { ItineraryView } from './itinerary-view';
import type { ItineraryFormValues } from './itinerary-form';

type Props = {
  packageId: number;
  page: number;
};

type Action =
  | {
      type: 'create';
      values: ItineraryFormValues;
    }
  | {
      type: 'update';
      id: number;
      values: ItineraryFormValues;
    }
  | {
      type: 'delete';
      id: number;
    };

export function ItineraryContainer({
  packageId,
  page,
}: Props) {
  const queryClient = useQueryClient();

  const packageQuery = useQuery({
    queryKey: ['packages', packageId],

    queryFn: () =>
      PackageService.get(packageId),
  });

  const itineraryQuery = useQuery({
    queryKey: [
      'itinerary',
      packageId,
      { page },
    ],

    queryFn: () =>
      ItineraryService.list({
        packageId,
        page,
        limit: 10,
      }),
  });

  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      switch (action.type) {
        case 'create':
          await ItineraryService.create({
            packageId,
            ...action.values,
          });
          break;

        case 'update':
          await ItineraryService.update(
            action.id,
            action.values,
          );
          break;

        case 'delete':
          await ItineraryService.remove(action.id);
          break;
      }
    },

    onSuccess: async (_, action) => {
      await queryClient.invalidateQueries({
        queryKey: ['itinerary', packageId],
      });

      const messages = {
        create: 'Activity created successfully',
        update: 'Activity updated successfully',
        delete: 'Activity deleted successfully',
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

  if (
    packageQuery.isPending ||
    itineraryQuery.isPending
  ) {
    return <p role="status">Loading itinerary...</p>;
  }

  if (
    packageQuery.isError ||
    itineraryQuery.isError
  ) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(
            packageQuery.error ?? itineraryQuery.error,
          )}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void packageQuery.refetch();
            void itineraryQuery.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <ItineraryView
      packageId={packageId}
      packageName={packageQuery.data.name}
      items={itineraryQuery.data.data}
      meta={itineraryQuery.data.meta}
      onCreate={(values) =>
        runAction({
          type: 'create',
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