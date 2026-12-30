'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const schema = z.object({
  amount: z.coerce
    .number()
    .int()
    .min(1, 'Payment must be greater than zero'),

  method: z.enum(['CASH', 'BANK', 'MOBILE_BANKING']),

  reference: z.string().trim(),
});

type Values = z.output<typeof schema>;

export type PaymentFormData = Values & {
  bookingId: number;
};

type Props = {
  bookingId: number;
  due: number;
  onSubmit: (data: PaymentFormData) => Promise<void>;
};

export function PaymentForm({
  bookingId,
  due,
  onSubmit,
}: Props) {
  const paymentSchema = schema.superRefine((values, context) => {
    if (values.amount > due) {
      context.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'Payment cannot exceed the outstanding balance',
      });
    }

    if (values.method !== 'CASH' && !values.reference) {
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
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      method: 'CASH',
      reference: '',
    },
  });

  async function submitPayment(values: Values) {
    try {
      await onSubmit({
        bookingId,
        ...values,
      });

      reset();
    } catch (error) {
      setError('root.server', {
        message:
          error instanceof Error
            ? error.message
            : 'Could not record the payment',
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submitPayment)}
      className="space-y-4"
    >
      <Input
        label="Amount (BDT)"
        type="number"
        min={1}
        max={due}
        step={1}
        {...register('amount')}
        error={errors.amount?.message}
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

      {errors.root?.server && (
        <p role="alert" className="text-sm text-red-600">
          {errors.root.server.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || due <= 0}
      >
        {isSubmitting ? 'Recording...' : 'Record payment'}
      </Button>
    </form>
  );
}