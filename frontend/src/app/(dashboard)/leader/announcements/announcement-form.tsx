'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const schema = z.object({
  title: z.string().trim().min(3).max(100),
  message: z.string().trim().min(10).max(1000),
});

export type AnnouncementFormValues = z.infer<typeof schema>;

type Props = {
  initialValues?: AnnouncementFormValues;

  onSubmit: (
    values: AnnouncementFormValues,
  ) => Promise<void>;
};

export function AnnouncementForm({
  initialValues,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialValues?.title ?? '',
      message: initialValues?.message ?? '',
    },
  });

  async function submitAnnouncement(
    values: AnnouncementFormValues,
  ) {
    try {
      await onSubmit(values);

      if (!initialValues) {
        reset();
      }
    } catch (error) {
      setError('root.server', {
        message:
          error instanceof Error
            ? error.message
            : 'Could not save the announcement',
      });
    }
  }

  return (
    <Card>
      <h2 className="mb-4 font-semibold">
        {initialValues
          ? 'Edit announcement'
          : 'Create announcement'}
      </h2>

      <form
        onSubmit={handleSubmit(submitAnnouncement)}
        className="space-y-4"
      >
        <Input
          label="Announcement title"
          maxLength={100}
          {...register('title')}
          error={errors.title?.message}
        />

        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">
            Message
          </span>

          <textarea
            rows={5}
            maxLength={1000}
            {...register('message')}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              errors.message
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
          />

          {errors.message && (
            <span className="text-xs text-red-600">
              {errors.message.message}
            </span>
          )}
        </label>

        {errors.root?.server && (
          <p role="alert" className="text-sm text-red-600">
            {errors.root.server.message}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : initialValues
              ? 'Update announcement'
              : 'Publish announcement'}
        </Button>
      </form>
    </Card>
  );
}