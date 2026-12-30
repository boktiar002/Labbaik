import { PageHeader } from '@/components/ui/page-header';
import { SearchBar } from '@/components/ui/search-bar';
import { Table } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

type VisaStatus =
  | 'NOT_APPLIED'
  | 'APPLIED'
  | 'APPROVED'
  | 'REJECTED';

type Booking = {
  id: number;
  bookingNo: string;
  status: 'ACTIVE' | 'CANCELLED';
  visaStatus: VisaStatus;

  pilgrim: {
    name: string;
    phone: string;
  };
};

type Props = {
  packageId: number;
  packageName: string;
  search: string;
  bookings: Booking[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
};

const visaColors = {
  NOT_APPLIED: 'gray',
  APPLIED: 'yellow',
  APPROVED: 'green',
  REJECTED: 'red',
} as const;

export function PilgrimsView({
  packageId,
  packageName,
  search,
  bookings,
  meta,
}: Props) {
  return (
    <>
      <PageHeader
        title="Assigned Pilgrims"
        subtitle={packageName}
      />

      <div className="mb-4">
        <SearchBar placeholder="Search pilgrims" />
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title="No pilgrims found"
          text="Pilgrims assigned to this package will appear here."
        />
      ) : (
        <Table
          head={[
            'Booking',
            'Pilgrim',
            'Phone',
            'Visa status',
            'Booking status',
          ]}
        >
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>{booking.bookingNo}</td>

              <td>{booking.pilgrim.name}</td>

              <td>{booking.pilgrim.phone}</td>

              <td>
                <Badge color={visaColors[booking.visaStatus]}>
                  {booking.visaStatus.replaceAll('_', ' ')}
                </Badge>
              </td>

              <td>
                <Badge
                  color={
                    booking.status === 'ACTIVE'
                      ? 'green'
                      : 'gray'
                  }
                >
                  {booking.status}
                </Badge>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Pagination
        {...meta}
        basePath={`/leader/packages/${packageId}/pilgrims`}
        params={{ search }}
      />
    </>
  );
}