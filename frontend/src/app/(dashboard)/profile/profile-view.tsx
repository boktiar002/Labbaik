'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import { AccountForm } from '@/components/accounts/account-form';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { UserService } from '@/Resources/User/Services/UserServices';
import { errorMessage } from '@/config/axios-config';
import type { User } from '@/lib/types';

function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const element = event.currentTarget;
    const form = new FormData(element);

    const currentPassword = String(form.get('currentPassword') ?? '');
    const newPassword = String(form.get('newPassword') ?? '');
    const confirmation = String(form.get('confirmation') ?? '');

    if (newPassword !== confirmation) {
      setError('New passwords do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('Choose a password different from your current password.');
      return;
    }

    if (
      newPassword.length < 8 ||
      new TextEncoder().encode(newPassword).length > 72 ||
      new TextEncoder().encode(currentPassword).length > 72
    ) {
      setError('Use a valid password of at least 8 characters and at most 72 UTF-8 bytes.');
      return;
    }

    setBusy(true);

    try {
      await UserService.changePassword({
        currentPassword,
        newPassword,
      });

      element.reset();
      toast.success('Password changed successfully');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Change password
      </h2>

      <form onSubmit={submit}>
        <fieldset disabled={busy} className="space-y-4">
          <Input
            name="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
            required
          />

          <Input
            name="newPassword"
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />

          <Input
            name="confirmation"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </fieldset>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy} className="mt-5">
          {busy ? 'Updating...' : 'Change password'}
        </Button>
      </form>
    </Card>
  );
}

export function ProfileView({ user }: { user: User }) {
  const router = useRouter();

  const roles = {
    ADMIN: 'Administrator',
    LEADER: 'Group Leader',
    PILGRIM: 'Pilgrim',
  };

  return (
    <>
      <PageHeader
        title="My Profile"
        subtitle={roles[user.role]}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <AccountForm
          user={user}
          onSaved={() => router.refresh()}
        />

        <PasswordForm />
      </div>
    </>
  );
}
