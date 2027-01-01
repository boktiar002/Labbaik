'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import toast from 'react-hot-toast';

import { AuthService } from '@/Resources/Auth/Services/AuthServices';
import { errorMessage } from '@/config/axios-config';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const schema = z.object({
  name: z.string().trim().min(2).max(60),

  email: z.email('Enter a valid email'),

  phone: z.string().regex(
    /^01[3-9]\d{8}$/,
    'Enter a valid Bangladeshi mobile number',
  ),

  password: z.string().min(8).refine(
    (value) =>
      new TextEncoder().encode(value).length <= 72,

    'Password must not exceed 72 UTF-8 bytes',
  ),
});

type Values = z.infer<typeof schema>;

export function RegisterForm() {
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
      name: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  async function onSubmit(values: Values) {
    try {
      await AuthService.register(values);

      window.location.replace('/login?registered=1');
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
        label="Full name"
        autoComplete="name"
        {...register('name')}
        error={errors.name?.message}
      />

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        {...register('email')}
        error={errors.email?.message}
      />

      <Input
        label="Phone number"
        type="tel"
        autoComplete="tel"
        {...register('phone')}
        error={errors.phone?.message}
      />

      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        {...register('password')}
        error={errors.password?.message}
      />

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting
          ? 'Creating account...'
          : 'Create account'}
      </Button>
    </form>
  );
}
