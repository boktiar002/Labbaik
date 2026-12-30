'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { Table } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { date } from '@/lib/format';

import {
  ItineraryForm,
  type ItineraryFormValues,
} from './itinerary-form';

type ItineraryItem = Omit<ItineraryFormValues, 'notes'> & {
  id: number;
  notes: string | null;
};

type Props = {
  packageId: number;
  packageName: string;
  items: ItineraryItem[];

  meta: {
    page: number;
    limit: number;
    total: number;
  };

  onCreate: (values: ItineraryFormValues) => Promise<void>;

  onUpdate: (
    id: number,
    values: ItineraryFormValues,
  ) => Promise<void>;

  onDelete: (id: number) => Promise<void>;
};

export function ItineraryView({
  packageId,
  packageName,
  items,
  meta,
  onCreate,
  onUpdate,
  onDelete,
}: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const editingItem = items.find(
    (item) => item.id === editingId,
  );

  async function saveActivity(values: ItineraryFormValues) {
    if (editingItem) {
      await onUpdate(editingItem.id, values);
      setEditingId(null);
    } else {
      await onCreate(values);
    }
  }

  async function deleteActivity(id: number) {
    if (!window.confirm('Delete this itinerary activity?')) {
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
          : 'Could not delete the activity',
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Itinerary Management"
        subtitle={packageName}
      />

      <ItineraryForm
        key={editingItem?.id ?? 'create'}
        initialValues={
          editingItem
            ? {
                ...editingItem,
                date: editingItem.date.slice(0, 10),
                time: editingItem.time.slice(0, 5),
              }
            : undefined
        }
        onSubmit={saveActivity}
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
        Scheduled activities
      </h2>

      {deleteError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {deleteError}
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="No itinerary activities"
          text="Add the first activity using the form above."
        />
      ) : (
        <Table
          head={[
            'Day',
            'Date',
            'Time',
            'Activity',
            'Location',
            'Actions',
          ]}
        >
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.dayNo}</td>

              <td>{date(item.date)}</td>

              <td>{item.time.slice(0, 5)}</td>

              <td>
                <p className="font-medium">
                  {item.title}
                </p>

                {item.notes && (
                  <p className="text-xs text-gray-500">
                    {item.notes}
                  </p>
                )}
              </td>

              <td>{item.location}</td>

              <td>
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
                    onClick={() => deleteActivity(item.id)}
                  >
                    {deletingId === item.id
                      ? 'Deleting...'
                      : 'Delete'}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Pagination
        {...meta}
        basePath={`/leader/packages/${packageId}/itinerary`}
        params={{}}
      />
    </>
  );
}