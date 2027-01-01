import { ItineraryApi } from '../API/ItineraryApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type { ItineraryInput } from '@/lib/types';

export const ItineraryService = {
  list(params: QueryParams) {
    return ItineraryApi.list(params);
  },

  create(data: ItineraryInput) {
    return ItineraryApi.create(data);
  },

  update(
    id: number,
    data: Partial<Omit<ItineraryInput, 'packageId'>>,
  ) {
    return ItineraryApi.update(id, data);
  },

  remove(id: number) {
    return ItineraryApi.remove(id);
  },
};