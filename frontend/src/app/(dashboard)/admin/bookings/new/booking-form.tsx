'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const schema = z.object({
  pilgrimId: z.coerce.number().int().positive('Select a pilgrim'),
  packageId: z.coerce.number().int().positive('Select a package'),
  discount: z.coerce.number().int().min(0),
  advance: z.coerce.number().int().min(0),
  method: z.enum(['CASH', 'BANK', 'MOBILE_BANKING']),
  reference: z.string().trim(),
});

export type BookingFormValues = z.output<typeof schema>;

type Props = {
  pilgrims: { id: number; name: string }[];
  packages: { id: number; name: string; price: number }[];
  onSubmit: (values: BookingFormValues) => Promise<void>;
};

export function BookingForm({
  pilgrims,
  packages,
  onSubmit,
}: Props) {
  const bookingSchema = schema.superRefine((values, context) => {
    const selectedPackage = packages.find(
      (item) => item.id === values.packageId,
    );

    if (selectedPackage) {
      if (values.discount > selectedPackage.price) {
        context.addIssue({
          code: 'custom',
          path: ['discount'],
          message: 'Discount cannot exceed the package price',
        });
      }

      if (
        values.advance >
        selectedPackage.price - values.discount
      ) {
        context.addIssue({
          code: 'custom',
          path: ['advance'],
          message: 'Advance cannot exceed the payable amount',
        });
      }
    }

    if (
      values.advance > 0 &&
      values.method !== 'CASH' &&
      !values.reference
    ) {
      context.addIssue({
        code: 'custom',
        path: ['reference'],
        message: 'Payment reference is required',
      });
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof schema>,
    unknown,
    BookingFormValues
  >({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      pilgrimId: 0,
      packageId: 0,
      discount: 0,
      advance: 0,
      method: 'CASH',
      reference: '',
    },
  });

  return (
    <Card>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <Select
          label="Pilgrim"
          {...register('pilgrimId')}
          error={errors.pilgrimId?.message}
          options={[
            { value: 0, label: 'Select pilgrim' },
            ...pilgrims.map((pilgrim) => ({
              value: pilgrim.id,
              label: pilgrim.name,
            })),
          ]}
        />

        <Select
          label="Package"
          {...register('packageId')}
          error={errors.packageId?.message}
          options={[
            { value: 0, label: 'Select package' },
            ...packages.map((item) => ({
              value: item.id,
              label: `${item.name} - BDT ${item.price}`,
            })),
          ]}
        />

        <Input
          label="Discount (BDT)"
          type="number"
          min={0}
          step={1}
          {...register('discount')}
          error={errors.discount?.message}
        />

        <Input
          label="Advance payment (BDT)"
          type="number"
          min={0}
          step={1}
          {...register('advance')}
          error={errors.advance?.message}
        />

        <Select
          label="Payment method"
          {...register('method')}
          options={[
            { value: 'CASH', label: 'Cash' },
            { value: 'BANK', label: 'Bank' },
            {
              value: 'MOBILE_BANKING',
              label: 'Mobile banking',
            },
          ]}
          error={errors.method?.message}
        />

        <Input
          label="Payment reference"
          {...register('reference')}
          error={errors.reference?.message}
        />

        <Button
          type="submit"
          disabled={
            isSubmitting ||
            pilgrims.length === 0 ||
            packages.length === 0
          }
        >
          {isSubmitting ? 'Creating booking...' : 'Create booking'}
        </Button>
      </form>
    </Card>
  );
}