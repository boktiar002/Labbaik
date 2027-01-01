'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { ServiceService } from '@/Resources/Service/Services/ServiceServices';
import { errorMessage } from '@/config/axios-config';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import type { Service } from '@/lib/types';

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(200),
});

type Values = z.infer<typeof schema>;

type Props = {
  service?: Service;
  onDone?: () => void;
};

export function ServiceForm({
  service,
  onDone,
}: Props) {
  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: (values: Values) =>
      service
        ? ServiceService.update(service.id, values)
        : ServiceService.create(values),

    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: ['services'],
        }),

        client.invalidateQueries({
          queryKey: ['packages'],
        }),
      ]);
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<Values>({
    resolver: zodResolver(schema),

    defaultValues: {
      name: service?.name ?? '',
      description: service?.description ?? '',
    },
  });

  async function onSubmit(values: Values) {
    try {
      await mutation.mutateAsync(values);

      toast.success(
        service ? 'Service updated' : 'Service added',
      );

      if (!service) {
        reset();
      }

      onDone?.();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <Card>
      <h2 className="mb-4 font-semibold">
        {service ? 'Edit service' : 'Add service'}
      </h2>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <Input
          label="Service name"
          {...register('name')}
          error={errors.name?.message}
        />

        <Input
          label="Description"
          {...register('description')}
          error={errors.description?.message}
        />

        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : service
                ? 'Save changes'
                : 'Add service'}
          </Button>

          {service && (
            <Button
              type="button"
              variant="secondary"
              onClick={onDone}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
