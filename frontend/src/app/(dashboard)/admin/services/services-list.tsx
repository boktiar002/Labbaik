'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { ServiceService } from '@/Resources/Service/Services/ServiceServices';
import { errorMessage } from '@/config/axios-config';

import { PageHeader } from '@/components/ui/page-header';
import { SearchBar } from '@/components/ui/search-bar';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

import { ServiceForm } from './service-form';
import { DeleteServiceButton } from './delete-service-button';

export function ServicesList({
  search,
  page,
}: {
  search: string;
  page: number;
}) {
  const [editingId, setEditingId] =
    useState<number | null>(null);

  const query = useQuery({
    queryKey: ['services', { search, page }],

    queryFn: () =>
      ServiceService.list({
        search,
        page,
        limit: 10,
      }),
  });

  const editingService = query.data?.data.find(
    (service) => service.id === editingId,
  );

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Manage services included in pilgrimage packages."
      />

      <div className="mb-6">
        <ServiceForm
          key={editingService?.id ?? 'create'}
          service={editingService}
          onDone={() => setEditingId(null)}
        />
      </div>

      <div className="mb-4">
        <SearchBar placeholder="Search services" />
      </div>

      {query.isPending && (
        <p role="status">
          Loading services...
        </p>
      )}

      {query.isError && (
        <div role="alert" className="space-y-3">
          <p className="text-red-700">
            {errorMessage(query.error)}
          </p>

          <Button
            type="button"
            variant="secondary"
            onClick={() => query.refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {query.isSuccess && (
        <>
          {query.data.data.length === 0 ? (
            <EmptyState
              title="No services found"
              text="Change your search or add a service."
            />
          ) : (
            <Table
              head={[
                'Service',
                'Description',
                'Actions',
              ]}
            >
              {query.data.data.map((service) => (
                <tr key={service.id}>
                  <td className="font-medium">
                    {service.name}
                  </td>

                  <td>
                    {service.description || 'Not provided'}
                  </td>

                  <td>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          setEditingId(service.id)
                        }
                      >
                        Edit
                      </Button>

                      <DeleteServiceButton
                        id={service.id}
                        onDeleted={() => {
                          if (editingId === service.id) {
                            setEditingId(null);
                          }
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          )}

          <Pagination
            {...query.data.meta}
            basePath="/admin/services"
            params={{ search }}
          />
        </>
      )}
    </>
  );
}
