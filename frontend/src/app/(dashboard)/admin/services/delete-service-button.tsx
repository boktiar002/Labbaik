'use client';

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { ServiceService } from '@/Resources/Service/Services/ServiceServices';
import { errorMessage } from '@/config/axios-config';

import { Button } from '@/components/ui/button';

export function DeleteServiceButton({
  id,
  onDeleted,
}: {
  id: number;
  onDeleted?: () => void;
}) {
  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: ServiceService.remove,

    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ['services'],
      });

      toast.success('Service deleted');
      onDeleted?.();
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  return (
    <Button
      type="button"
      variant="danger"
      disabled={mutation.isPending}
      onClick={() => {
        if (window.confirm('Delete this service?')) {
          mutation.mutate(id);
        }
      }}
    >
      {mutation.isPending ? 'Deleting...' : 'Delete'}
    </Button>
  );
}
