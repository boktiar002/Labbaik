import axios from 'axios';
import type { IAxios } from '@/interfaces/IAxios';

export const axiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
  withCredentials: true,
});

export async function getAxios<T, B = unknown>(
  info: IAxios<B>,
): Promise<T> {
  const response = await axiosInstance.request<T>(info);
  return response.data;
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<{
    message?: string | string[];
  }>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string') return message;

    if (!error.response) {
      return 'Cannot connect to the backend';
    }

    if (error.response.status === 401) {
      return 'Please sign in again';
    }
  }

  return 'The request failed. Please try again.';
}
