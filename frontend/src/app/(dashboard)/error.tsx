'use client';

type Props = {
  error: Error;
  reset: () => void;
};

export default function ErrorPage({ reset }: Props) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-6"
    >
      <p className="font-semibold text-red-700">
        Could not load this page
      </p>

      <p className="mt-1 text-sm text-red-600">
        Please retry. If the problem continues,
        check the API and your session.
      </p>

      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm"
      >
        Try again
      </button>
    </div>
  );
}