import 'server-only';

import { cookies } from 'next/headers';

const base = (
  process.env.API_BASE_URL ??
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API returned ${status}`);
    this.name = 'ApiError';
  }
}

export async function serverGet<T>(path: string): Promise<T> {
  const token = (await cookies())
    .get('labbaik_session')?.value;

  const response = await fetch(`${base}/api${path}`, {
    cache: 'no-store',
    headers: token
      ? {
          Cookie:
            'labbaik_session=' +
            encodeURIComponent(token),
        }
      : {},
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json() as Promise<T>;
}
