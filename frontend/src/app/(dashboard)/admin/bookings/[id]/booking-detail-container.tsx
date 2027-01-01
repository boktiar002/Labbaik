'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { BookingService } from '@/Resources/Booking/Services/BookingServices';
import { PaymentService } from '@/Resources/Payment/Services/PaymentServices';

import { errorMessage } from '@/config/axios-config';
import { Button } from '@/components/ui/button';

import { BookingDetailView } from './booking-detail';
import { BookingManagement } from './booking-management';
import { PaymentManagement } from './payment-management';

import type { PaymentFormData } from './payment-form';

type Props = {
  id: number;
};

export function BookingDetailContainer({
  id,
}: Props) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['bookings', id],

    queryFn: () => BookingService.get(id),
  });

  const paymentMutation = useMutation({
    mutationFn: (data: PaymentFormData) =>
      PaymentService.create(data),

    onSuccess: async () => {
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
        'Payment recorded successfully',
      );
    },
  });

  async function handlePayment(
    data: PaymentFormData,
  ) {
    try {
      await paymentMutation.mutateAsync(data);
    } catch (error) {
      const message = errorMessage(error);

      toast.error(message);

      throw new Error(message);
    }
  }

  if (query.isPending) {
    return (
      <p role="status">
        Loading booking details...
      </p>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-700">
          {errorMessage(query.error)}
        </p>

        <Button
          variant="secondary"
          onClick={() => {
            void query.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      <BookingDetailView
        booking={query.data}
        onPayment={handlePayment}
      />

      <BookingManagement booking={query.data} />

      <PaymentManagement booking={query.data} />
    </>
  );
}