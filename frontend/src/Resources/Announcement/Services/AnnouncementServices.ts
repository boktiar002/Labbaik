import { AnnouncementApi } from '../API/AnnouncementApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type { AnnouncementInput } from '@/lib/types';

export const AnnouncementService = {
  list(params: QueryParams) {
    return AnnouncementApi.list(params);
  },

  create(data: AnnouncementInput) {
    return AnnouncementApi.create(data);
  },

  update(
    id: number,
    data: Partial<Omit<AnnouncementInput, 'packageId'>>,
  ) {
    return AnnouncementApi.update(id, data);
  },

  remove(id: number) {
    return AnnouncementApi.remove(id);
  },
};