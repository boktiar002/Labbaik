import type { Metadata } from 'next';

import PublicLayout from './PublicLayout/Layout';

import './globals.css';

export const metadata: Metadata = {
  title: 'Labbaik',
  description: 'Hajj and Umrah Agency Management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <PublicLayout>
          {children}
        </PublicLayout>
      </body>
    </html>
  );
}
