type Props = {
  title: string;
  text?: string;
};

export function EmptyState({ title, text }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
      <p className="font-semibold text-gray-800">
        {title}
      </p>

      {text && (
        <p className="mt-1 text-sm text-gray-500">
          {text}
        </p>
      )}
    </div>
  );
}