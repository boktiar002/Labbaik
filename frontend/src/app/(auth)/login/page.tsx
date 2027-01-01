import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSession, HOME } from '@/lib/session';

import { LoginForm } from './login-form';

type Props = {
  searchParams: Promise<{
    registered?: string;
  }>;
};

export default async function LoginPage({
  searchParams,
}: Props) {
  const session = await getSession();

  if (session) {
    redirect(HOME[session.role]);
  }

  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-2 text-xl font-bold text-emerald-900">
          Labbaik
        </p>

        <h1 className="text-2xl font-bold">
          Sign in
        </h1>

        <p className="mb-6 mt-2 text-sm text-gray-500">
          Access your pilgrimage account.
        </p>

        {params.registered === '1' && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Account created. You can now sign in.
          </p>
        )}

        <LoginForm />

        <p className="mt-6 text-center text-sm text-gray-500">
          New pilgrim?{' '}
          <Link
            href="/register"
            className="font-semibold text-emerald-800"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
