import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  User,
  UserInput,
  UserUpdate,
  ChangePasswordInput,
} from '@/lib/types';

export const UserApi = {
  list(params: QueryParams = {}) {
    return getAxios<Paged<User>>({
      url: '/users',
      method: 'GET',
      params,
    });
  },

  get(id: number) {
    return getAxios<User>({
      url: `/users/${id}`,
      method: 'GET',
    });
  },

  create(data: UserInput) {
    return getAxios<User>({
      url: '/users',
      method: 'POST',
      data,
    });
  },

  update(id: number, data: UserUpdate) {
    return getAxios<User>({
      url: `/users/${id}`,
      method: 'PATCH',
      data,
    });
  },

  changePassword(data: ChangePasswordInput) {
    return getAxios<{ message: string }>({
      url: '/users/me/password',
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/users/${id}`,
      method: 'DELETE',
    });
  },
};
