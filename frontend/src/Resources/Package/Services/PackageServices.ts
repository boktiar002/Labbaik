import { PackageApi } from '../API/PackageApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  PackageInput,
  PackageUpdate,
} from '@/lib/types';

export const PackageService = {
  list(params: QueryParams = {}) {
    return PackageApi.list(params);
  },

  get(id: number) {
    return PackageApi.get(id);
  },

  create(data: PackageInput) {
    return PackageApi.create(data);
  },

  update(id: number, data: PackageUpdate) {
    return PackageApi.update(id, data);
  },

  remove(id: number) {
    return PackageApi.remove(id);
  },
};
