import { requireRole } from '@/lib/session';
import { serverGet } from '@/config/server-api';

import type {
  LeaderStats,
  Package,
  Paged,
} from '@/lib/types';

import { LeaderDashboardView } from './leader-dashboard-view';

async function getAssignedPackages(): Promise<Package[]> {
  const packages: Package[] = [];
  let page = 1;

  while (true) {
    const result = await serverGet<Paged<Package>>(
      `/packages?mine=true&page=${page}&limit=100`,
    );

    packages.push(...result.data);

    if (
      result.data.length === 0 ||
      packages.length >= result.meta.total
    ) {
      return packages;
    }

    page += 1;
  }
}

export default async function LeaderDashboardPage() {
  await requireRole('LEADER');

  const [stats, packages] = await Promise.all([
    serverGet<LeaderStats>('/dashboard/leader'),
    getAssignedPackages(),
  ]);

  return (
    <LeaderDashboardView
      stats={stats}
      packages={packages}
    />
  );
}