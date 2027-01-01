import { AuthApi } from '../API/AuthApi';

import type {
  LoginInput,
  RegisterInput,
} from '@/lib/types';

export const AuthService = {
  login(data: LoginInput) {
    return AuthApi.login(data);
  },

  register(data: RegisterInput) {
    return AuthApi.register(data);
  },

  me() {
    return AuthApi.me();
  },

  logout() {
    return AuthApi.logout();
  },
};
