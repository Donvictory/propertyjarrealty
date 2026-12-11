'use client';

import { useTransition, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/app/actions/auth';
import type { SessionPayload } from '@/lib/types';
import AdminHeader from './AdminHeader';

const TABS = [
  { href: '/admin', label: 'Properties' },
  { href: '/admin/payments', label: 'Payments' },
  { href: '/admin/campaign', label: 'Campaign' },
  { href: '/admin/admins', label: 'Admin users', superAdminOnly: true },
  { href: '/admin/settings', label: 'Settings' },
];

const roleLabel = (role: string) => (role === 'super_admin' ? 'Super admin' : 'Admin');

/**
 * Admin console shell, laid out like the client account area: a dark band with the greeting and the
 * section tabs, then the page on the paper background.
 */
export default function AdminLayoutClient({ children, session }: { children: ReactNode; session: SessionPayload }) {
  const pathname = usePathname();
  const [signingOut, startSignOut] = useTransition();
  const tabs = TABS.filter((t) => !t.superAdminOnly || session.role === 'super_admin');
  const first = session.adminName.split(' ')[0] || 'there';

  return (
    <>
      <AdminHeader />
      <main className="pt-20">
        <section className="stay-dark bg-ink text-paper">
          <div className="shell pt-12 lg:pt-16">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-center gap-6 sm:gap-8">
                <span
                  aria-hidden
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand text-2xl font-semibold text-on-brand lg:h-24 lg:w-24"
                >
                  {session.adminName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="inline-flex rounded-full bg-paper/10 px-3 py-1 text-xs font-medium text-paper/80">
                    {roleLabel(session.role)}
                  </p>
                  <h1 className="mt-3 text-3xl font-medium tracking-[-0.02em] lg:text-[44px]">Hello, {first}.</h1>
                  <p className="mt-1 break-all text-sm text-paper/60">{session.adminEmail}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => startSignOut(() => logoutAction())}
                className="btn-fill btn-paper inline-flex h-11 items-center self-start border border-paper/30 px-6 text-sm font-medium disabled:opacity-60 sm:self-auto"
              >
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </div>

            <nav aria-label="Admin" className="scrollbar-hide -mx-4 mt-10 overflow-x-auto border-t border-paper/15 px-4 sm:mx-0 sm:px-0">
              <ul className="flex gap-1">
                {tabs.map((t) => {
                  const active = t.href === '/admin' ? pathname === '/admin' : pathname?.startsWith(t.href);
                  return (
                    <li key={t.href} className="shrink-0">
                      <Link
                        href={t.href}
                        aria-current={active ? 'page' : undefined}
                        className={`btn-fill btn-paper relative inline-flex h-11 items-center px-4 text-sm ${
                          active ? 'text-paper' : 'text-paper/65'
                        }`}
                      >
                        {t.label}
                        {active && <span aria-hidden className="absolute inset-x-4 bottom-0 h-0.5 bg-brand" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </section>

        <div className="shell py-12 lg:py-16">{children}</div>
      </main>
    </>
  );
}
