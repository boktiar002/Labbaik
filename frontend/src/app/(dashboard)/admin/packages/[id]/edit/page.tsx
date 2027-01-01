import { notFound } from 'next/navigation';

import { PackageEditor } from '../../package-editor';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditPackagePage({
  params,
}: Props) {
  const { id } = await params;
  const packageId = Number(id);

  if (
    !Number.isSafeInteger(packageId) ||
    packageId <= 0
  ) {
    notFound();
  }

  return <PackageEditor packageId={packageId} />;
}
