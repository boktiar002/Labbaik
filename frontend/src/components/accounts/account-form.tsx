'use client';

import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import { UserService } from '@/Resources/User/Services/UserServices';
import { errorMessage } from '@/config/axios-config';
import type { User } from '@/lib/types';

type Account = User & {
  gender?: string | null;
  dateOfBirth?: string | null;
};

type Props = {
  user?: Account | null;
  role?: 'PILGRIM' | 'LEADER';
  onSaved: () => void;
  onCancel?: () => void;
};

export function AccountForm({
  user,
  role,
  onSaved,
  onCancel,
}: Props) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const form = new FormData(event.currentTarget);

    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim().toLowerCase();
    const phone = String(form.get('phone') ?? '').trim();
    const passportNo = String(form.get('passportNo') ?? '').trim();
    const dateOfBirth = String(form.get('dateOfBirth') ?? '');
    const genderValue = String(form.get('gender') ?? '');
    const password = String(form.get('password') ?? '');

    const gender: 'MALE' | 'FEMALE' | null =
      genderValue === 'MALE' || genderValue === 'FEMALE'
        ? genderValue
        : null;

    if (name.length < 2 || name.length > 60) {
      setError('Name must contain 2 to 60 characters.');
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      setError('Enter a valid Bangladeshi mobile number.');
      return;
    }

    if (!user && (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    )) {
      setError('Password must contain at least 8 characters and at most 72 UTF-8 bytes.');
      return;
    }

    setBusy(true);

    try {
      if (user) {
        const payload = {
          name,
          email,
          phone,
          gender,
          passportNo: passportNo || null,
          dateOfBirth: dateOfBirth || null,
        };

        await UserService.update(user.id, payload);
      } else {
        if (!role) {
          setError('Account role is required.');
          return;
        }

        const payload = {
          name,
          email,
          phone,
          role,
          password,
          gender: gender ?? undefined,
          dateOfBirth: dateOfBirth || undefined,
          passportNo: passportNo || undefined,
        };

        await UserService.create(payload);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['packages'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]);

      toast.success(user ? 'Account updated' : 'Account created');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        {user ? 'Edit account information' : 'Create account'}
      </h2>

      <form onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4 md:grid-cols-2">
          <Input
            name="name"
            label="Full name"
            defaultValue={user?.name ?? ''}
            minLength={2}
            maxLength={60}
            required
            autoComplete="name"
          />

          <Input
            name="email"
            label="Email address"
            type="email"
            defaultValue={user?.email ?? ''}
            required
            autoComplete="email"
          />

          <Input
            name="phone"
            label="Mobile number"
            type="tel"
            defaultValue={user?.phone ?? ''}
            pattern="01[3-9][0-9]{8}"
            placeholder="01XXXXXXXXX"
            required
            autoComplete="tel"
          />

          <Select
            name="gender"
            label="Gender"
            defaultValue={user?.gender ?? ''}
            options={[
              { value: '', label: 'Not specified' },
              { value: 'MALE', label: 'Male' },
              { value: 'FEMALE', label: 'Female' },
            ]}
          />

          <Input
            name="dateOfBirth"
            label="Date of birth"
            type="date"
            defaultValue={user?.dateOfBirth?.slice(0, 10) ?? ''}
          />

          <Input
            name="passportNo"
            label="Passport number"
            defaultValue={user?.passportNo ?? ''}
          />

          {!user && (
            <Input
              name="password"
              label="Initial password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
            />
          )}
        </fieldset>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving...' : user ? 'Save changes' : 'Create account'}
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
