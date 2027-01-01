import { notFound } from 'next/navigation';

import { requireRole } from '@/lib/session';

import {
  serverGet,
  ApiError,
} from '@/config/server-api';

import type { Payment } from '@/lib/types';

import { ReceiptView } from './receipt-view';

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReceiptPage({
  params,
}: Props) {
  await requireRole('ADMIN', 'PILGRIM');

  const { id } = await params;
  const paymentId = Number(id);

  if (
    !Number.isSafeInteger(paymentId) ||
    paymentId <= 0
  ) {
    notFound();
  }

  const receipt = await serverGet<Payment>(
    `/payments/${paymentId}`,
  ).catch((error: unknown) => {
    if (
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404)
    ) {
      notFound();
    }

    throw error;
  });

  return <ReceiptView receipt={receipt} />;
}
