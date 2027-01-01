import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import {
  serverGet,
  ApiError,
} from '@/config/server-api';

import { HOME } from '@/helpers/authHelper';
import type { Role } from './types';

const sessionSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['ADMIN', 'LEADER', 'PILGRIM']),
});

export type Session = z.infer<typeof sessionSchema>;

export const getSession = cache(
  async (): Promise<Session | null> => {
    if (!(await cookies()).has('labbaik_session')) {
      return null;
    }

    try {
      const user = await serverGet<unknown>('/auth/me');
      return sessionSchema.parse(user);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        return null;
      }

      throw error;
    }
  },
);

export async function requireRole(...roles: Role[]) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  if (roles.length && !roles.includes(user.role)) {
    redirect(HOME[user.role]);
  }

  return user;
}

export { HOME };
