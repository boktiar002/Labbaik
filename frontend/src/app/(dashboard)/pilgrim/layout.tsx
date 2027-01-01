import { requireRole } from '@/lib/session';

export default async function PilgrimLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole('PILGRIM');

  return children;
}
