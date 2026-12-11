import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Logo from '@/components/site/Logo';
import ThemeToggle from '@/components/site/ThemeToggle';

/** Top bar for the admin console: same height, hairline and blur as the site header. */
export default function AdminHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="shell flex h-20 items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-muted">Admin console</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/"
            target="_blank"
            className="btn-fill btn-ink inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-medium text-ink sm:px-5"
          >
            <span className="hidden sm:inline">View website</span>
            <span className="sm:hidden">Site</span>
            <ArrowUpRight aria-hidden size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </header>
  );
}
