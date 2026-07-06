'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// The persistent left rail for the signed in app. Kept short on purpose: review,
// history, GitHub, then account. The active route is highlighted so you always
// know where you are.
const NAV = [
  { href: '/review', label: 'Review', icon: '›_' },
  { href: '/history', label: 'History', icon: '⟲' },
  { href: '/github', label: 'GitHub', icon: '⑂' },
  { href: '/billing', label: 'Billing', icon: '◆' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
      <div className="border-b border-border px-5 py-4">
        <Link href="/review" className="font-mono text-lg font-bold text-ink">
          <span className="text-primary">›</span> CodeReviewBot
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-raised text-ink'
                  : 'text-muted hover:bg-raised/60 hover:text-ink'
              }`}
            >
              <span className="w-5 font-mono text-xs text-subtle">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
