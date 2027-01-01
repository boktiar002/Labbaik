import { getAxios } from '@/config/axios-config';

import type {
  AdminStats,
  LeaderStats,
} from '@/lib/types';

export const DashboardApi = {
  admin() {
    return getAxios<AdminStats>({
      url: '/dashboard/stats',
      method: 'GET',
    });
  },

  leader() {
    return getAxios<LeaderStats>({
      url: '/dashboard/leader',
      method: 'GET',
    });
  },
};