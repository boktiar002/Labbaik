import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  Announcement,
  AnnouncementInput,
} from '@/lib/types';

export const AnnouncementApi = {
  list(params: QueryParams) {
    return getAxios<Paged<Announcement>>({
      url: '/announcements',
      method: 'GET',
      params,
    });
  },

  create(data: AnnouncementInput) {
    return getAxios<Announcement>({
      url: '/announcements',
      method: 'POST',
      data,
    });
  },

  update(
    id: number,
    data: Partial<Omit<AnnouncementInput, 'packageId'>>,
  ) {
    return getAxios<Announcement>({
      url: `/announcements/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/announcements/${id}`,
      method: 'DELETE',
    });
  },
};