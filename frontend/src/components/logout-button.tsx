'use client';

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { AuthService } from '@/Resources/Auth/Services/AuthServices';
import { errorMessage } from '@/config/axios-config';

export function LogoutButton() {
  const client = useQueryClient();

  const logout = useMutation({
    mutationFn: AuthService.logout,

    onSuccess: () => {
      client.clear();

      window.location.replace('/login');
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  return (
    <button
      type="button"
      disabled={logout.isPending}
      onClick={() => logout.mutate()}
      className="rounded-lg border border-white/30 px-4 py-2 text-sm text-white hover:bg-white/10"
    >
      {logout.isPending ? 'Signing out...' : 'Logout'}
    </button>
  );
}
