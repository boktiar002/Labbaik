import { AnnouncementsContainer } from './announcements-container';

type Props = {
  searchParams: Promise<{
    packageId?: string;
    page?: string;
  }>;
};

export default async function AnnouncementsPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const rawPackageId = Number(params.packageId ?? '0');

  const selectedPackageId =
    Number.isSafeInteger(rawPackageId) &&
    rawPackageId > 0
      ? rawPackageId
      : null;

  const pageNumber = Number(params.page ?? '1');

  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1;

  return (
    <AnnouncementsContainer
      selectedPackageId={selectedPackageId}
      page={page}
    />
  );
}