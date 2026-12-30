'use client';

import { Button } from '@/components/ui/button';

export function PrintButton() {
  return (
    <div className="mt-6 print:hidden">
      <Button
        type="button"
        onClick={() => window.print()}
      >
        Print receipt
      </Button>
    </div>
  );
}