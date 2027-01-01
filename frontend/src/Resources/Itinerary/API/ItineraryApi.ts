import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  ItineraryItem,
  ItineraryInput,
} from '@/lib/types';

export const ItineraryApi = {
  list(params: QueryParams) {
    return getAxios<Paged<ItineraryItem>>({
      url: '/itinerary',
      method: 'GET',
      params,
    });
  },

  create(data: ItineraryInput) {
    return getAxios<ItineraryItem>({
      url: '/itinerary',
      method: 'POST',
      data,
    });
  },

  update(
    id: number,
    data: Partial<Omit<ItineraryInput, 'packageId'>>,
  ) {
    return getAxios<ItineraryItem>({
      url: `/itinerary/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/itinerary/${id}`,
      method: 'DELETE',
    });
  },
};