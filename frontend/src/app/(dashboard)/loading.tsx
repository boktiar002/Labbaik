export default function Loading() {
  return (
    <div
      className="animate-pulse space-y-4"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-8 w-48 rounded bg-gray-200" />

      <div className="h-64 rounded-xl bg-gray-200" />
    </div>
  );
}