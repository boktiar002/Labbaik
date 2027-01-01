import { requireRole } from '@/lib/session';
import { serverGet } from '@/config/server-api';
import type { User } from '@/lib/types';

import { ProfileView } from './profile-view';

export default async function ProfilePage() {
  const session = await requireRole();

  const user = await serverGet<User>(`/users/${session.id}`);

  return <ProfileView user={user} />;
}
