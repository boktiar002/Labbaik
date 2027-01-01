'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useQueryClient } from '@tanstack/react-query';

import toast from 'react-hot-toast';

import { AuthService } from '@/Resources/Auth/Services/AuthServices';
import { errorMessage } from '@/config/axios-config';
import { HOME } from '@/helpers/authHelper';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const schema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
});

type Values = z.infer<typeof schema>;

export function LoginForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<Values>({
    resolver: zodResolver(schema),

    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: Values) {
    try {
      const { user } = await AuthService.login(values);

      queryClient.clear();

      window.location.replace(HOME[user.role]);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        {...register('email')}
        error={errors.email?.message}
      />

      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        {...register('password')}
        error={errors.password?.message}
      />

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  );
}
