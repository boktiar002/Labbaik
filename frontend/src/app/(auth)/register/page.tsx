import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSession, HOME } from '@/lib/session';

import { RegisterForm } from './register-form';

export default async function RegisterPage() {
  const session = await getSession();

  if (session) {
    redirect(HOME[session.role]);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-2 text-xl font-bold text-emerald-900">
          Labbaik
        </p>

        <h1 className="mb-6 text-2xl font-bold">
          Create a pilgrim account
        </h1>

        <RegisterForm />

        <p className="mt-6 text-center text-sm text-gray-500">
          Already registered?{' '}
          <Link
            href="/login"
            className="font-semibold text-emerald-800"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
