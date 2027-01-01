import Link from 'next/link';

import { LogoutButton } from './logout-button';

import type { Role } from '@/lib/types';

const LINKS: Record<
  Role,
  { href: string; label: string }[]
> = {
  ADMIN: [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/packages', label: 'Packages' },
    { href: '/admin/services', label: 'Services' },
    { href: '/admin/pilgrims', label: 'Pilgrims' },
    { href: '/admin/leaders', label: 'Group leaders' },
    { href: '/admin/bookings', label: 'Bookings' },
  ],

  LEADER: [
    { href: '/leader', label: 'Dashboard' },
    {
      href: '/leader/announcements',
      label: 'Announcements',
    },
  ],

  PILGRIM: [
    { href: '/pilgrim', label: 'My bookings' },
    { href: '/pilgrim/trip', label: 'Trip updates' },
  ],
};

export function Sidebar({
  role,
  name,
}: {
  role: Role;
  name: string;
}) {
  return (
    <aside className="flex w-full flex-col bg-emerald-900 p-4 text-white md:min-h-screen md:w-60 md:shrink-0 print:hidden">
      <div className="mb-6 px-2">
        <p className="text-xl font-bold">
          Labbaik
        </p>

        <p className="text-xs text-amber-400">
          Hajj &amp; Umrah Agency
        </p>
      </div>

      <nav
        aria-label="Dashboard navigation"
        className="flex flex-wrap gap-1 md:flex-col"
      >
        {LINKS[role].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-lg px-3 py-2 text-sm hover:bg-white/10"
          >
            {link.label}
          </Link>
        ))}

        <Link
          href="/profile"
          className="rounded-lg px-3 py-2 text-sm hover:bg-white/10"
        >
          Profile
        </Link>
      </nav>

      <div className="mt-auto px-2 pt-6 text-sm">
        <p className="mb-1 font-medium">
          {name}
        </p>

        <p className="mb-4 text-xs text-white/70">
          {role}
        </p>

        <LogoutButton />
      </div>
    </aside>
  );
}
