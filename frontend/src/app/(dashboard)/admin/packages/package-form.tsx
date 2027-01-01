'use client';

import Link from 'next/link';

import {
  Controller,
  useForm,
} from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import type {
  Package,
  PackageInput,
  Service,
  User,
} from '@/lib/types';

const schema = z.object({
  code: z.string().trim().regex(
    /^[A-Z0-9-]{2,15}$/,
    'Use 2-15 uppercase letters, digits or dashes',
  ),

  name: z.string().trim().min(3).max(80),

  type: z.enum(['HAJJ', 'UMRAH']),

  price: z.coerce.number().int().min(1),

  departureDate: z.iso.date(),

  returnDate: z.iso.date(),

  totalSeats: z.coerce.number().int().min(1).max(300),

  isActive: z.boolean(),

  leaderId: z.string(),

  serviceIds: z.array(
    z.number().int().positive(),
  ).min(1, 'Select at least one service'),
}).superRefine((values, context) => {
  if (values.returnDate <= values.departureDate) {
    context.addIssue({
      code: 'custom',
      path: ['returnDate'],
      message: 'Return date must be after departure date',
    });
  }
});

type Values = z.output<typeof schema>;

type Props = {
  initial?: Package;
  services: Service[];
  leaders: User[];
  onSubmit: (values: PackageInput) => Promise<void>;
};

export function PackageForm({
  initial,
  services,
  leaders,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<
    z.input<typeof schema>,
    unknown,
    Values
  >({
    resolver: zodResolver(schema),

    defaultValues: {
      code: initial?.code ?? '',
      name: initial?.name ?? '',
      type: initial?.type ?? 'UMRAH',
      price: initial?.price ?? 0,
      departureDate: initial?.departureDate.slice(0, 10) ?? '',
      returnDate: initial?.returnDate.slice(0, 10) ?? '',
      totalSeats: initial?.totalSeats ?? 40,
      isActive: initial?.isActive ?? true,
      leaderId: initial?.leaderId
        ? String(initial.leaderId)
        : '',
      serviceIds: initial?.services?.map((item) => item.id) ?? [],
    },
  });

  async function submit(values: Values) {
    await onSubmit({
      ...values,
      leaderId: values.leaderId
        ? Number(values.leaderId)
        : null,
    });
  }

  return (
    <Card>
      <form
        onSubmit={handleSubmit(submit)}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Package code"
            {...register('code')}
            error={errors.code?.message}
          />

          <Input
            label="Package name"
            {...register('name')}
            error={errors.name?.message}
          />

          <Select
            label="Package type"
            {...register('type')}
            options={[
              { value: 'HAJJ', label: 'Hajj' },
              { value: 'UMRAH', label: 'Umrah' },
            ]}
            error={errors.type?.message}
          />

          <Input
            label="Price (BDT)"
            type="number"
            min={1}
            step={1}
            {...register('price')}
            error={errors.price?.message}
          />

          <Input
            label="Departure date"
            type="date"
            {...register('departureDate')}
            error={errors.departureDate?.message}
          />

          <Input
            label="Return date"
            type="date"
            {...register('returnDate')}
            error={errors.returnDate?.message}
          />

          <Input
            label="Total seats"
            type="number"
            min={1}
            max={300}
            {...register('totalSeats')}
            error={errors.totalSeats?.message}
          />

          <Select
            label="Group leader"
            {...register('leaderId')}
            options={[
              { value: '', label: 'Not assigned' },

              ...leaders.map((leader) => ({
                value: String(leader.id),
                label: leader.name,
              })),
            ]}
          />
        </div>

        <fieldset>
          <legend className="mb-3 font-semibold">
            Included services
          </legend>

          {services.length === 0 ? (
            <p className="text-sm text-red-700">
              Add services to the catalogue first.
            </p>
          ) : (
            <Controller
              control={control}
              name="serviceIds"
              render={({ field }) => (
                <div className="grid gap-3 md:grid-cols-2">
                  {services.map((service) => (
                    <label
                      key={service.id}
                      className="flex items-center gap-2 rounded-lg border p-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={field.value.includes(service.id)}
                        onChange={(event) => {
                          field.onChange(
                            event.target.checked
                              ? [...field.value, service.id]
                              : field.value.filter(
                                  (id) => id !== service.id,
                                ),
                          );
                        }}
                      />

                      {service.name}
                    </label>
                  ))}
                </div>
              )}
            />
          )}

          {errors.serviceIds?.message && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {errors.serviceIds.message}
            </p>
          )}
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            {...register('isActive')}
          />
          Package is active
        </label>

        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            disabled={isSubmitting || services.length === 0}
          >
            {isSubmitting
              ? 'Saving...'
              : initial
                ? 'Save changes'
                : 'Create package'}
          </Button>

          <Link
            href={initial
              ? `/admin/packages/${initial.id}`
              : '/admin/packages'}
            className="rounded-lg border px-4 py-2 text-sm font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>
    </Card>
  );
}
