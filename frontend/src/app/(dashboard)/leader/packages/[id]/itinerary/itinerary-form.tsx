'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const schema = z.object({
  dayNo: z.coerce.number().int().min(1).max(60),
  date: z.iso.date(),
  time: z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    'Enter a valid time',
  ),
  title: z.string().trim().min(3).max(80),
  location: z.string().trim().min(2).max(100),
  notes: z.string().trim(),
});

export type ItineraryFormValues = z.output<typeof schema>;

type Props = {
  initialValues?: Partial<
    Omit<ItineraryFormValues, 'notes'>
  > & {
    notes?: string | null;
  };

  onSubmit: (values: ItineraryFormValues) => Promise<void>;
};

export function ItineraryForm({
  initialValues,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof schema>,
    unknown,
    ItineraryFormValues
  >({
    resolver: zodResolver(schema),
    defaultValues: {
      dayNo: initialValues?.dayNo ?? 1,
      date: initialValues?.date ?? '',
      time: initialValues?.time ?? '',
      title: initialValues?.title ?? '',
      location: initialValues?.location ?? '',
      notes: initialValues?.notes ?? '',
    },
  });

  async function submitActivity(values: ItineraryFormValues) {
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
            : 'Could not save the activity',
      });
    }
  }

  return (
    <Card>
      <h2 className="mb-4 font-semibold">
        {initialValues ? 'Edit activity' : 'Add activity'}
      </h2>

      <form
        onSubmit={handleSubmit(submitActivity)}
        className="space-y-4"
      >
        <Input
          label="Day number"
          type="number"
          min={1}
          max={60}
          {...register('dayNo')}
          error={errors.dayNo?.message}
        />

        <Input
          label="Date"
          type="date"
          {...register('date')}
          error={errors.date?.message}
        />

        <Input
          label="Time"
          type="time"
          {...register('time')}
          error={errors.time?.message}
        />

        <Input
          label="Activity title"
          {...register('title')}
          error={errors.title?.message}
        />

        <Input
          label="Location"
          {...register('location')}
          error={errors.location?.message}
        />

        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">
            Notes
          </span>

          <textarea
            rows={3}
            {...register('notes')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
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
              ? 'Update activity'
              : 'Add activity'}
        </Button>
      </form>
    </Card>
  );
}