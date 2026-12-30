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

  try {
    const receipt = await serverGet<Payment>(
      `/payments/${paymentId}`,
    );

    return <ReceiptView receipt={receipt} />;
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 403)
    ) {
      notFound();
    }

    throw error;
  }
}