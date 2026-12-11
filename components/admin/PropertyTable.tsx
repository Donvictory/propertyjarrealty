'use client';

import { useState } from 'react';
import type { Property } from '@/lib/types';
import { Plus, Search } from 'lucide-react';
import PropertyModal from './PropertyModal';

interface PropertyTableProps {
  initialProperties: Property[];
}

export default function PropertyTable({ initialProperties }: PropertyTableProps) {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editing, setEditing] = useState<Property | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingProperty, setDeletingProperty] = useState<Property | null>(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  
  const stats = [
    { label: 'Total properties', value: properties.length },
    { label: 'Active listings', value: properties.filter((p) => p.tag !== 'Sold').length },
    { label: 'Sold', value: properties.filter((p) => p.tag === 'Sold').length },
    { label: 'Featured', value: properties.filter((p) => ['Exclusive', 'Featured', 'New Listing'].includes(p.tag ?? '')).length },
  ];

  const filtered = properties.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      p.type.toLowerCase().includes(search.toLowerCase())
  );

  const totalFiltered = filtered.length;
  const totalPages = Math.ceil(totalFiltered / ITEMS_PER_PAGE);
  const displayPage = Math.min(currentPage, Math.max(1, totalPages));
  const paginated = filtered.slice((displayPage - 1) * ITEMS_PER_PAGE, displayPage * ITEMS_PER_PAGE);

  const startIdx = totalFiltered === 0 ? 0 : (displayPage - 1) * ITEMS_PER_PAGE + 1;
  const endIdx = Math.min(displayPage * ITEMS_PER_PAGE, totalFiltered);

   
  const pageRange = [];
  const maxButtons = 5;
  let startPage = Math.max(1, displayPage - 2);
  const endPage = Math.min(totalPages, startPage + maxButtons - 1);
  if (endPage - startPage < maxButtons - 1) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }
  for (let i = startPage; i <= endPage; i++) {
    pageRange.push(i);
  }

  function openAdd() {
    setEditing(null);
    setModal('add');
  }

  function openEdit(p: Property) {
    setEditing(p);
    setModal('edit');
  }

  function handleSaved(saved: Property) {
    setProperties((prev) => {
      const exists = prev.find((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
    setModal(null);
  }

  async function confirmDelete() {
    if (!deletingProperty) return;
    const id = deletingProperty.id;
    setDeletingProperty(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert('Failed to delete property. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  // Quiet outline pills; "Sold" recedes, everything else carries the brand colour.
  const tagClass = (tag: string) => (tag === 'Sold' ? 'border-line text-muted' : 'border-brand/40 text-brand');

  return (
    <>
      {}
      <dl className="mb-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className="rounded-xl border border-line bg-panel p-5 lg:p-6">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className={`font-display mt-3 text-4xl tabular-nums lg:text-5xl ${i === 0 ? 'text-brand' : 'text-ink'}`}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      {}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search properties"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search properties..."
            className="h-12 w-full border border-line bg-paper pl-11 pr-4 text-[15px] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
          />
        </div>
        <button
          onClick={openAdd}
          className="btn-fill btn-brand inline-flex h-12 items-center gap-2 whitespace-nowrap bg-brand px-6 text-sm font-medium text-on-brand"
        >
          <Plus aria-hidden size={18} strokeWidth={1.75} /> Add property
        </button>
      </div>

      {}
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-panel">
                <th className="text-left px-6 py-4 text-xs font-medium text-muted">Property</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-muted hidden md:table-cell">Location</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-muted hidden lg:table-cell">Price</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-muted hidden lg:table-cell">Details</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-muted">Tag</th>
                <th className="text-right px-6 py-4 text-xs font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {totalFiltered === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-muted text-sm">
                    {search ? 'No properties match your search.' : 'No properties yet. Add one above.'}
                  </td>
                </tr>
              )}
              {paginated.map((p) => (
                <tr key={p.id} className="hover:bg-panel transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-panel">
                        <img src={p.image} alt="" className="h-full w-full rounded-none object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-ink leading-tight">{p.title}</p>
                        <p className="text-muted text-xs mt-0.5">{p.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted hidden md:table-cell">{p.location}</td>
                  <td className="px-6 py-4 text-ink font-medium hidden lg:table-cell">{p.price}</td>
                  <td className="px-6 py-4 text-muted text-xs hidden lg:table-cell">
                    {[
                      p.beds ? `${p.beds}bd` : null,
                      p.baths ? `${p.baths}ba` : null,
                      p.sqft ? `${p.sqft} sqft` : null,
                    ].filter(Boolean).join(' · ') || '—'}
                  </td>
                  <td className="px-6 py-4">
                    {p.tag ? (
                      <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${tagClass(p.tag)}`}>
                        {p.tag}
                      </span>
                    ) : (
                      <span className="text-muted text-xs">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="btn-fill btn-ink h-9 rounded-lg border border-line px-3 text-xs font-medium text-ink"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingProperty(p)}
                        disabled={deletingId === p.id}
                        className="btn-fill h-9 rounded-lg border border-red-500/30 px-3 text-xs font-medium text-red-600 [--fill-bg:#dc2626] [--fill-fg:#fff] disabled:opacity-50 dark:text-red-400"
                      >
                        {deletingId === p.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-line px-6 py-4 sm:flex-row">
          <p className="text-xs text-muted font-medium">
            Showing <span className="font-semibold text-ink">{startIdx}</span> to{" "}
            <span className="font-semibold text-ink">{endIdx}</span> of{" "}
            <span className="font-semibold text-ink">{totalFiltered}</span> properties
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={displayPage === 1}
                className="btn-fill btn-ink flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink disabled:opacity-40"
                aria-label="Previous page"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {pageRange.map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`min-w-[36px] h-9 px-3 rounded-lg text-xs font-medium transition-all ${
                    displayPage === page
                      ? 'bg-brand text-on-brand'
                      : 'btn-fill btn-ink border border-line text-ink'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={displayPage === totalPages}
                className="btn-fill btn-ink flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink disabled:opacity-40"
                aria-label="Next page"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {}
      {modal && (
        <PropertyModal
          property={modal === 'edit' ? editing : null}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {}
      {deletingProperty && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto">
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideUp {
              from { transform: translateY(16px); opacity: 0; }
              to { transform: translateY(0); opacity: 1; }
            }
            .animate-fade-in {
              animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
            .animate-slide-up {
              animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
          `}</style>

          {}
          <div 
            onClick={() => setDeletingProperty(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
          />
          
          {}
          <div className="relative bg-paper rounded-2xl overflow-hidden max-w-md w-full p-6 sm:p-8 border border-line animate-slide-up transition-all z-10">
            {}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 mb-6">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {}
            <div className="text-center mb-8">
              <h3 className="text-xl font-medium text-ink mb-2">Delete Property?</h3>
              <p className="text-muted text-sm leading-relaxed">
                Are you sure you want to permanently delete <span className="font-medium text-ink">{deletingProperty.title}</span>? This action is permanent and cannot be undone.
              </p>
            </div>

            {}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setDeletingProperty(null)}
                className="btn-fill btn-ink h-12 flex-1 border border-line px-5 text-center text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-12 flex-1 rounded-lg bg-red-600 px-5 text-center text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
