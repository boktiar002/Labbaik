import 'server-only';

import { cookies } from 'next/headers';

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API returned ${status}`);
    this.name = 'ApiError';
  }
}

export async function serverGet<T>(path: string): Promise<T> {
  const configuredBase = process.env.API_BASE_URL?.trim();

  if (process.env.VERCEL === '1' && !configuredBase) {
    throw new Error('Backend service binding is not configured');
  }

  const base = (
    configuredBase || 'http://127.0.0.1:4000'
  ).replace(/\/+$/, '');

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
