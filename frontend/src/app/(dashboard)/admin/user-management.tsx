'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { AccountForm } from '@/components/accounts/account-form';
import { PageHeader } from '@/components/ui/page-header';
import { SearchBar } from '@/components/ui/search-bar';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';

import { UserService } from '@/Resources/User/Services/UserServices';
import { errorMessage } from '@/config/axios-config';
import type { User } from '@/lib/types';

type Props = {
  role: 'PILGRIM' | 'LEADER';
  page: number;
  search: string;
};

const LIMIT = 10;

export function UserManagement({ role, page, search }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState<User | null | undefined>(undefined);

  const pilgrim = role === 'PILGRIM';
  const title = pilgrim ? 'Pilgrims' : 'Group Leaders';
  const singular = pilgrim ? 'pilgrim' : 'group leader';
  const basePath = pilgrim ? '/admin/pilgrims' : '/admin/leaders';

  const query = useQuery({
    queryKey: ['users', { role, page, search, limit: LIMIT }],
    queryFn: () => UserService.list({
      role,
      page,
      limit: LIMIT,
      search,
    }),
  });

  const deletion = useMutation({
    mutationFn: (id: number) => UserService.remove(id),

    onSuccess: async () => {
      toast.success('Account deleted');

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['packages'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]);
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  function remove(user: User) {
    if (window.confirm(`Delete the account belonging to ${user.name}?`)) {
      deletion.mutate(user.id);
    }
  }

  return (
    <>
      <PageHeader
        title={title}
        action={
          <Button
            type="button"
            disabled={editing !== undefined}
            onClick={() => setEditing(null)}
          >
            Add {singular}
          </Button>
        }
      />

      {editing !== undefined && (
        <div className="mb-6">
          <AccountForm
            key={editing?.id ?? 'create'}
            user={editing}
            role={role}
            onSaved={() => {
              setEditing(undefined);
              router.refresh();
            }}
            onCancel={() => setEditing(undefined)}
          />
        </div>
      )}

      <div className="mb-4">
        <SearchBar placeholder={`Search ${title.toLowerCase()}`} />
      </div>

      {query.isPending && <p role="status">Loading accounts...</p>}

      {query.isError && (
        <div role="alert" className="space-y-3 text-red-700">
          <p>{errorMessage(query.error)}</p>

          <Button
            type="button"
            variant="secondary"
            onClick={() => query.refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {query.data && (
        <>
          {query.data.data.length === 0 ? (
            <EmptyState
              title={`No ${title.toLowerCase()} found`}
              text="Create an account or change your search."
            />
          ) : (
            <Table head={['Name', 'Email', 'Phone', 'Passport', 'Actions']}>
              {query.data.data.map((user) => (
                <tr key={user.id}>
                  <td className="font-semibold">{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{user.passportNo || 'Not specified'}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={editing !== undefined || deletion.isPending}
                        onClick={() => setEditing(user)}
                      >
                        Edit
                      </Button>

                      <Button
                        type="button"
                        variant="danger"
                        disabled={editing !== undefined || deletion.isPending}
                        onClick={() => remove(user)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          )}

          <Pagination
            {...query.data.meta}
            basePath={basePath}
            params={{ search }}
          />
        </>
      )}
    </>
  );
}
