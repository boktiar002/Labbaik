import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  Package,
  PackageInput,
  PackageUpdate,
} from '@/lib/types';

export const PackageApi = {
  list(params: QueryParams = {}) {
    return getAxios<Paged<Package>>({
      url: '/packages',
      method: 'GET',
      params,
    });
  },

  get(id: number) {
    return getAxios<Package>({
      url: `/packages/${id}`,
      method: 'GET',
    });
  },

  create(data: PackageInput) {
    return getAxios<Package>({
      url: '/packages',
      method: 'POST',
      data,
    });
  },

  update(id: number, data: PackageUpdate) {
    return getAxios<Package>({
      url: `/packages/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/packages/${id}`,
      method: 'DELETE',
    });
  },
};
