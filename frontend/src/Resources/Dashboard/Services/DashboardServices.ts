import { DashboardApi } from '../API/DashboardApi';

export const DashboardService = {
  admin() {
    return DashboardApi.admin();
  },

  leader() {
    return DashboardApi.leader();
  },
};