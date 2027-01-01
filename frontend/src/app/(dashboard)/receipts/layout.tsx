import { requireRole } from '@/lib/session';

export default async function ReceiptsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole('ADMIN', 'PILGRIM');

  return children;
}
