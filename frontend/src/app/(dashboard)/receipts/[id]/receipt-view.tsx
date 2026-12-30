import { taka, date } from '@/lib/format';

import { PrintButton } from './print-button';

type ReceiptData = {
  receiptNo: string;
  bookingId: number;
  amount: number;
  method: 'CASH' | 'BANK' | 'MOBILE_BANKING';
  reference: string | null;
  paidAt: string;
};

type Props = {
  receipt: ReceiptData;
};

export function ReceiptView({ receipt }: Props) {
  return (
    <article className="max-w-xl rounded-xl border border-gray-200 bg-white p-6 print:max-w-none print:border-0 print:p-0">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-emerald-900">
          Labbaik
        </h1>

        <p className="text-sm text-gray-600">
          Hajj &amp; Umrah Agency
        </p>

        <h2 className="mt-4 text-xl font-semibold">
          Payment Receipt
        </h2>
      </header>

      <dl className="my-5 space-y-3">
        <div>
          <dt className="text-sm text-gray-500">
            Receipt number
          </dt>
          <dd>{receipt.receiptNo}</dd>
        </div>

        <div>
          <dt className="text-sm text-gray-500">
            Booking ID
          </dt>
          <dd>{receipt.bookingId}</dd>
        </div>

        <div>
          <dt className="text-sm text-gray-500">
            Paid amount
          </dt>
          <dd className="text-xl font-bold text-emerald-800">
            {taka(receipt.amount)}
          </dd>
        </div>

        <div>
          <dt className="text-sm text-gray-500">
            Payment method
          </dt>
          <dd>{receipt.method.replaceAll('_', ' ')}</dd>
        </div>

        <div>
          <dt className="text-sm text-gray-500">
            Reference
          </dt>
          <dd>{receipt.reference || 'Not applicable'}</dd>
        </div>

        <div>
          <dt className="text-sm text-gray-500">
            Payment date
          </dt>
          <dd>{date(receipt.paidAt)}</dd>
        </div>
      </dl>

      <footer className="border-t pt-4 text-sm text-gray-500">
        Computer-generated payment receipt.
      </footer>

      <PrintButton />
    </article>
  );
}