import { UserApi } from '../API/UserApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  UserInput,
  UserUpdate,
  ChangePasswordInput,
} from '@/lib/types';

export const UserService = {
  list(params: QueryParams = {}) {
    return UserApi.list(params);
  },

  get(id: number) {
    return UserApi.get(id);
  },

  create(data: UserInput) {
    return UserApi.create(data);
  },

  update(id: number, data: UserUpdate) {
    return UserApi.update(id, data);
  },

  changePassword(data: ChangePasswordInput) {
    return UserApi.changePassword(data);
  },

  remove(id: number) {
    return UserApi.remove(id);
  },
};
