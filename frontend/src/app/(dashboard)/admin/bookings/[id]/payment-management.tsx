'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { PaymentService } from '@/Resources/Payment/Services/PaymentServices';
import { errorMessage } from '@/config/axios-config';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import { taka } from '@/lib/format';

import type {
  Booking,
  Payment,
  PaymentInput,
} from '@/lib/types';

type Props = {
  booking: Booking;
};

type PaymentUpdate = Partial<
  Omit<PaymentInput, 'bookingId'>
>;

type PaymentAction =
  | {
      type: 'update';
      id: number;
      data: PaymentUpdate;
    }
  | {
      type: 'delete';
      id: number;
    };

export function PaymentManagement({
  booking,
}: Props) {
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  const [validationError, setValidationError] =
    useState('');

  const selectedPayment = booking.payments.find(
    (payment) => payment.id === selectedId,
  );

  const maxAmount = selectedPayment
    ? booking.dueAmount + selectedPayment.amount
    : 0;

  const mutation = useMutation({
    mutationFn: async (action: PaymentAction) => {
      if (action.type === 'update') {
        await PaymentService.update(
          action.id,
          action.data,
        );
      } else {
        await PaymentService.remove(action.id);
      }
    },

    onSuccess: async (_result, action) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['payments'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ]);

      toast.success(
        action.type === 'update'
          ? 'Payment updated successfully'
          : 'Payment record deleted successfully',
      );

      setSelectedId(null);
      setValidationError('');
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  function updatePayment(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      !selectedPayment ||
      booking.status !== 'ACTIVE' ||
      mutation.isPending
    ) {
      return;
    }

    setValidationError('');

    const form = new FormData(event.currentTarget);

    const amount = Number(form.get('amount'));
    const method = String(form.get('method'));
    const reference = String(
      form.get('reference') ?? '',
    ).trim();

    if (
      !Number.isSafeInteger(amount) ||
      amount < 1
    ) {
      setValidationError(
        'Enter a valid payment amount.',
      );
      return;
    }

    if (amount > maxAmount) {
      setValidationError(
        `Payment cannot exceed ${taka(maxAmount)}.`,
      );
      return;
    }

    if (
      method !== 'CASH' &&
      method !== 'BANK' &&
      method !== 'MOBILE_BANKING'
    ) {
      setValidationError(
        'Select a valid payment method.',
      );
      return;
    }

    if (method !== 'CASH' && !reference) {
      setValidationError(
        'Payment reference is required.',
      );
      return;
    }

    mutation.mutate({
      type: 'update',
      id: selectedPayment.id,

      data: {
        amount,
        method: method as Payment['method'],
        reference,
      },
    });
  }

  function deletePayment() {
    if (
      !selectedPayment ||
      booking.status !== 'ACTIVE' ||
      mutation.isPending
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Delete payment record ${selectedPayment.receiptNo}?\n\n` +
        `Amount: ${taka(selectedPayment.amount)}\n\n` +
        'This will remove the receipt and increase the outstanding balance. ' +
        'It will not issue a refund. This action cannot be undone.',
    );

    if (!confirmed) {
      return;
    }

    setValidationError('');

    mutation.mutate({
      type: 'delete',
      id: selectedPayment.id,
    });
  }

  return (
    <Card className="mt-8">
      <h2 className="mb-2 text-lg font-semibold">
        Payment Management
      </h2>

      <p className="mb-4 text-sm text-gray-500">
        Correct or remove existing payment records.
      </p>

      {booking.status !== 'ACTIVE' ? (
        <p className="text-sm text-gray-500">
          Payments cannot be modified for a cancelled
          booking.
        </p>
      ) : booking.payments.length === 0 ? (
        <p className="text-sm text-gray-500">
          No payment records are available.
        </p>
      ) : (
        <div className="space-y-4">
          <Select
            label="Select payment receipt"
            value={selectedId ?? ''}
            disabled={mutation.isPending}
            onChange={(event) => {
              setSelectedId(
                event.target.value
                  ? Number(event.target.value)
                  : null,
              );

              setValidationError('');
              mutation.reset();
            }}
            options={[
              {
                value: '',
                label: 'Select a payment',
              },

              ...booking.payments.map((payment) => ({
                value: payment.id,
                label: `${payment.receiptNo} (${taka(payment.amount)})`,
              })),
            ]}
          />

          {selectedPayment && (
            <form
              key={selectedPayment.id}
              onSubmit={updatePayment}
              className="space-y-4"
            >
              <fieldset
                disabled={mutation.isPending}
                className="space-y-4"
              >
                <div className="rounded-lg bg-gray-50 p-3 text-sm">
                  <p>
                    Receipt: {selectedPayment.receiptNo}
                  </p>

                  <p>
                    Current payment:{' '}
                    {taka(selectedPayment.amount)}
                  </p>

                  <p>
                    Maximum allowed: {taka(maxAmount)}
                  </p>
                </div>

                <Input
                  label="Payment amount (BDT)"
                  name="amount"
                  type="number"
                  min={1}
                  max={maxAmount}
                  step={1}
                  defaultValue={selectedPayment.amount}
                  required
                />

                <Select
                  label="Payment method"
                  name="method"
                  defaultValue={selectedPayment.method}
                  options={[
                    {
                      value: 'CASH',
                      label: 'Cash',
                    },
                    {
                      value: 'BANK',
                      label: 'Bank',
                    },
                    {
                      value: 'MOBILE_BANKING',
                      label: 'Mobile banking',
                    },
                  ]}
                />

                <Input
                  label="Payment reference"
                  name="reference"
                  defaultValue={
                    selectedPayment.reference ?? ''
                  }
                />

                {validationError && (
                  <p
                    role="alert"
                    className="text-sm text-red-600"
                  >
                    {validationError}
                  </p>
                )}

                {mutation.isError && (
                  <p
                    role="alert"
                    className="text-sm text-red-600"
                  >
                    {errorMessage(mutation.error)}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                  >
                    {mutation.isPending &&
                    mutation.variables?.type === 'update'
                      ? 'Updating...'
                      : 'Update payment'}
                  </Button>

                  <Button
                    type="button"
                    variant="danger"
                    disabled={mutation.isPending}
                    onClick={deletePayment}
                  >
                    {mutation.isPending &&
                    mutation.variables?.type === 'delete'
                      ? 'Deleting...'
                      : 'Delete payment'}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    disabled={mutation.isPending}
                    onClick={() => {
                      setSelectedId(null);
                      setValidationError('');
                      mutation.reset();
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </fieldset>
            </form>
          )}
        </div>
      )}
    </Card>
  );
}