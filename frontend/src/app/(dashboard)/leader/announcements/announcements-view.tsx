'use client';

import { useState } from 'react';

import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { date } from '@/lib/format';

import {
  AnnouncementForm,
  type AnnouncementFormValues,
} from './announcement-form';

type Announcement = AnnouncementFormValues & {
  id: number;
  createdAt: string;
};

type Props = {
  packages: { id: number; name: string }[];
  selectedPackageId: number | null;
  announcements: Announcement[];

  meta: {
    page: number;
    limit: number;
    total: number;
  };

  onPackageChange: (id: number | null) => void;

  onCreate: (
    packageId: number,
    values: AnnouncementFormValues,
  ) => Promise<void>;

  onUpdate: (
    id: number,
    values: AnnouncementFormValues,
  ) => Promise<void>;

  onDelete: (id: number) => Promise<void>;
};

export function AnnouncementsView({
  packages,
  selectedPackageId,
  announcements,
  meta,
  onPackageChange,
  onCreate,
  onUpdate,
  onDelete,
}: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const selectedPackage = packages.find(
    (item) => item.id === selectedPackageId,
  );

  const editingItem = announcements.find(
    (item) => item.id === editingId,
  );

  async function saveAnnouncement(
    values: AnnouncementFormValues,
  ) {
    if (!selectedPackage) return;

    if (editingItem) {
      await onUpdate(editingItem.id, values);
      setEditingId(null);
    } else {
      await onCreate(selectedPackage.id, values);
    }
  }

  async function deleteAnnouncement(id: number) {
    if (!window.confirm('Delete this announcement?')) {
      return;
    }

    setDeletingId(id);
    setDeleteError('');

    try {
      await onDelete(id);

      if (editingId === id) {
        setEditingId(null);
      }
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Could not delete the announcement',
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader title="Announcement Management" />

      <div className="mb-6 max-w-md">
        <Select
          label="Assigned package"
          value={selectedPackageId ?? ''}
          options={[
            { value: '', label: 'Select a package' },
            ...packages.map((item) => ({
              value: item.id,
              label: item.name,
            })),
          ]}
          onChange={(event) => {
            setEditingId(null);
            setDeleteError('');

            onPackageChange(
              event.target.value
                ? Number(event.target.value)
                : null,
            );
          }}
        />
      </div>

      {!selectedPackage ? (
        <EmptyState
          title={
            packages.length === 0
              ? 'No assigned packages'
              : 'Select a package'
          }
          text="Choose an assigned package to manage announcements."
        />
      ) : (
        <>
          <AnnouncementForm
            key={`${selectedPackage.id}:${editingItem?.id ?? 'create'}`}
            initialValues={editingItem}
            onSubmit={saveAnnouncement}
          />

          {editingItem && (
            <div className="mt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingId(null)}
              >
                Cancel editing
              </Button>
            </div>
          )}

          <h2 className="mb-4 mt-8 text-lg font-semibold">
            Published announcements
          </h2>

          {deleteError && (
            <p role="alert" className="mb-4 text-red-600">
              {deleteError}
            </p>
          )}

          {announcements.length === 0 ? (
            <EmptyState
              title="No announcements"
              text="Create the first announcement above."
            />
          ) : (
            <div className="space-y-4">
              {announcements.map((item) => (
                <Card key={item.id}>
                  <h3 className="font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {date(item.createdAt)}
                  </p>

                  <p className="my-4 whitespace-pre-wrap text-sm">
                    {item.message}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setEditingId(item.id)}
                    >
                      Edit
                    </Button>

                    <Button
                      type="button"
                      variant="danger"
                      disabled={deletingId !== null}
                      onClick={() => deleteAnnouncement(item.id)}
                    >
                      {deletingId === item.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <Pagination
            {...meta}
            basePath="/leader/announcements"
            params={{
              packageId: String(selectedPackage.id),
            }}
          />
        </>
      )}
    </>
  );
}