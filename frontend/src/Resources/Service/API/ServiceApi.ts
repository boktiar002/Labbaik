import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  Service,
  ServiceInput,
  ServiceUpdate,
} from '@/lib/types';

export const ServiceApi = {
  list(params: QueryParams = {}) {
    return getAxios<Paged<Service>>({
      url: '/services',
      method: 'GET',
      params,
    });
  },

  get(id: number) {
    return getAxios<Service>({
      url: `/services/${id}`,
      method: 'GET',
    });
  },

  create(data: ServiceInput) {
    return getAxios<Service>({
      url: '/services',
      method: 'POST',
      data,
    });
  },

  update(id: number, data: ServiceUpdate) {
    return getAxios<Service>({
      url: `/services/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/services/${id}`,
      method: 'DELETE',
    });
  },
};
