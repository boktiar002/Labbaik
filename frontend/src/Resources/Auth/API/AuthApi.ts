import { getAxios } from '@/config/axios-config';

import type {
  LoginInput,
  RegisterInput,
  SessionUser,
  User,
} from '@/lib/types';

export const AuthApi = {
  login(data: LoginInput) {
    return getAxios<{ user: SessionUser }>({
      url: '/auth/login',
      method: 'POST',
      data,
    });
  },

  register(data: RegisterInput) {
    return getAxios<User>({
      url: '/auth/register',
      method: 'POST',
      data,
    });
  },

  me() {
    return getAxios<User>({
      url: '/auth/me',
      method: 'GET',
    });
  },

  logout() {
    return getAxios<void>({
      url: '/auth/logout',
      method: 'POST',
    });
  },
};
