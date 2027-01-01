import { requireRole } from '@/lib/session';
import { UserManagement } from '../user-management';

type Props = {
  searchParams: Promise<{
    page?: string;
    search?: string;
  }>;
};

export default async function AdminPilgrimsPage({
  searchParams,
}: Props) {
  await requireRole('ADMIN');

  const params = await searchParams;
  const number = Number(params.page ?? '1');
  const page = Number.isSafeInteger(number) && number > 0 ? number : 1;

  const search = typeof params.search === 'string'
    ? params.search.trim()
    : '';

  return (
    <UserManagement
      role="PILGRIM"
      page={page}
      search={search}
    />
  );
}
