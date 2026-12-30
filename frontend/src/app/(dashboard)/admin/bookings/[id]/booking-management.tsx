'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';

import { errorMessage } from '@/config/axios-config';

import type {
  Booking,
  BookingUpdate,
} from '@/lib/types';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

type Props = {
  booking: Booking;
};

type Action =
  | {
      type: 'update';
      data: BookingUpdate;
    }
  | {
      type: 'delete';
    };

const visaOptions = [
  { value: 'NOT_APPLIED', label: 'Not applied' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
] as const;

export function BookingManagement({
  booking,
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [validationError, setValidationError] =
    useState('');

  const maxDiscount = Math.max(
    0,
    booking.totalAmount +
      booking.discount -
      booking.paidAmount,
  );

  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      if (action.type === 'delete') {
        await BookingService.remove(booking.id);
      } else {
        await BookingService.update(
          booking.id,
          action.data,
        );
      }
    },

    onSuccess: async (_, action) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['packages'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ]);

      if (action.type === 'delete') {
        toast.success('Booking deleted successfully');

        router.replace('/admin/bookings');
      } else {
        toast.success('Booking updated successfully');
      }
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  return (
    <Card className="mt-6">
      <h2 className="mb-4 font-semibold">
        Manage booking
      </h2>

      {booking.status === 'ACTIVE' && (
        <form
          key={`${booking.discount}:${booking.visaStatus}`}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setValidationError('');

            const form = new FormData(
              event.currentTarget,
            );

            const discount = Number(
              form.get('discount'),
            );

            const visaStatus = String(
              form.get('visaStatus'),
            ) as Booking['visaStatus'];

            if (
              !Number.isSafeInteger(discount) ||
              discount < 0 ||
              discount > maxDiscount
            ) {
              setValidationError(
                'Discount exceeds the permitted amount',
              );
              return;
            }

            if (
              !visaOptions.some(
                (item) => item.value === visaStatus,
              )
            ) {
              setValidationError(
                'Select a valid visa status',
              );
              return;
            }

            mutation.mutate({
              type: 'update',
              data: {
                discount,
                visaStatus,
              },
            });
          }}
        >
          <Input
            label="Discount (BDT)"
            name="discount"
            type="number"
            min={0}
            max={maxDiscount}
            step={1}
            required
            defaultValue={booking.discount}
          />

          <Select
            name="visaStatus"
            label="Visa status"
            options={visaOptions.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            defaultValue={booking.visaStatus}
          />

          <Button
            type="submit"
            disabled={mutation.isPending}
          >
            Save changes
          </Button>
        </form>
      )}

      {validationError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {validationError}
        </p>
      )}

      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {errorMessage(mutation.error)}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {booking.status === 'ACTIVE' && (
          <Button
            type="button"
            variant="secondary"
            disabled={mutation.isPending}
            onClick={() => {
              if (
                window.confirm(
                  'Cancel this booking? Existing payment records will remain.',
                )
              ) {
                mutation.mutate({
                  type: 'update',
                  data: {
                    status: 'CANCELLED',
                  },
                });
              }
            }}
          >
            Cancel booking
          </Button>
        )}

        <Button
          type="button"
          variant="danger"
          disabled={
            mutation.isPending ||
            booking.payments.length > 0
          }
          onClick={() => {
            if (
              window.confirm(
                'Permanently delete this booking?',
              )
            ) {
              mutation.mutate({
                type: 'delete',
              });
            }
          }}
        >
          Delete booking
        </Button>
      </div>

      {booking.payments.length > 0 && (
        <p className="mt-3 text-sm text-gray-500">
          Bookings with payment records cannot be deleted.
        </p>
      )}
    </Card>
  );
}