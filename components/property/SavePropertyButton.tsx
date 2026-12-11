'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { toggleSaved, useMe } from '@/lib/use-me';

const BASE =
  'btn-fill btn-ink inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start border border-line px-5 text-sm font-medium sm:w-52 sm:self-auto';

/**
 * "Save property" on the detail page. Signed out: goes to sign-in and saves on the way back.
 * Signed in: saves or unsaves in place.
 */
export default function SavePropertyButton({ propertyId }: { propertyId: string }) {
  const me = useMe();

  if (me.status === 'ready' && !me.user) {
    const next = `/campaign/${propertyId}`;
    return (
      <Link href={`/sign-in?next=${encodeURIComponent(next)}&save=${encodeURIComponent(propertyId)}`} className={BASE}>
        <Heart size={18} strokeWidth={1.75} aria-hidden />
        Save property
      </Link>
    );
  }

  // Until we know who is signed in, stay inert rather than send a signed-in visitor to sign-in.
  const saved = me.savedIds.includes(propertyId);
  return (
    <button
      type="button"
      disabled={me.status === 'loading'}
      aria-pressed={saved}
      title={saved ? 'Remove from saved properties' : undefined}
      onClick={() => toggleSaved(propertyId, !saved)}
      className={BASE}
    >
      <Heart size={18} strokeWidth={1.75} aria-hidden fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Saved' : 'Save property'}
    </button>
  );
}
