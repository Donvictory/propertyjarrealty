'use client';

import { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { SessionPayload } from '@/lib/types';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin';
  createdAt: string;
}

interface InviteForm {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'super_admin';
}

const EMPTY_FORM: InviteForm = { name: '', email: '', password: '', role: 'admin' };

export default function AdminUsersClient({ session }: { session: SessionPayload }) {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState<InviteForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isSuperAdmin = session.role === 'super_admin';

  useEffect(() => {
    fetch('/api/admins')
      .then((r) => r.json())
      .then((data) => {
        setAdmins(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdmins((prev) => [...prev, data]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setShowPassword(false);
      setSuccess(`Admin "${data.name}" has been added successfully.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add admin');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove ${name} as admin? They will lose all access immediately.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch('/api/admins', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      setAdmins((prev) => prev.filter((a) => a.id !== id));
      setSuccess(`${name} has been removed.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete admin');
    } finally {
      setDeletingId(null);
    }
  }

  const inputClass = 'w-full border border-line bg-paper px-4 py-3 text-[15px] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none';
  const labelClass = 'mb-2 block text-sm font-medium text-ink';

  return (
    <div>
      {}
      <div className="flex items-start justify-between mb-8">
        <div>

          <h2 className="text-3xl font-medium tracking-[-0.02em]">Admin Users</h2>
          <p className="mt-3 text-muted">Manage who has access to this dashboard.</p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={() => { setShowForm(true); setError(''); setSuccess(''); }}
            className="flex items-center gap-2 bg-brand text-on-brand h-12 px-6 rounded-lg font-medium text-sm btn-fill btn-brand whitespace-nowrap"
          >
            <span className="text-lg leading-none">+</span> Add Admin
          </button>
        )}
      </div>

      {}
      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
          <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}
      {success && (
        <div className="mb-6 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3">
          <p className="text-green-700 dark:text-green-400 text-sm font-medium">{success}</p>
        </div>
      )}

      {}
      {showForm && isSuperAdmin && (
        <div className="bg-paper border border-brand/20 rounded-xl p-5 sm:p-8 mb-8">
          <h3 className="text-ink font-medium mb-6 text-lg">Add New Admin</h3>
          <form onSubmit={handleInvite} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass} htmlFor="au-name">Full Name</label>
              <input id="au-name" name="name" required value={form.name} onChange={handleChange} placeholder="Jane Doe" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="au-email">Email</label>
              <input id="au-email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="jane@example.com" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="au-password">Initial Password</label>
              <div className="relative">
                <input
                  id="au-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 8 characters"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand transition-colors p-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="au-role">Role</label>
              <select id="au-role" name="role" value={form.role} onChange={handleChange} className={inputClass}>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div className="md:col-span-2 flex gap-4 mt-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-fill btn-ink border border-line text-ink h-12 font-medium text-sm whitespace-nowrap">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="flex-1 bg-brand text-on-brand h-12 rounded-lg font-medium text-sm whitespace-nowrap btn-fill btn-brand disabled:opacity-60">
                {saving ? 'Adding...' : 'Add Admin'}
              </button>
            </div>
          </form>
        </div>
      )}

      {}
      <div className="bg-paper border border-line rounded-xl overflow-hidden">
        {loading ? (
          <div className="text-center py-20 text-muted text-sm italic">Loading personnel data...</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-panel">
                <th className="text-left px-6 py-4 text-xs font-medium text-muted">Admin</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-muted hidden md:table-cell">Email</th>
                {}
                <th className="text-left px-6 py-4 text-xs font-medium text-muted hidden lg:table-cell">Added</th>
                {isSuperAdmin && <th className="text-right px-6 py-4 text-xs font-medium text-muted">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-panel transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand/10 flex items-center justify-center text-brand text-sm font-medium shrink-0">
                        {admin.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-ink">{admin.name}</p>
                        {admin.id === session.adminId && <p className="text-xs text-brand font-normal">Current User</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted hidden md:table-cell">{admin.email}</td>
                  {}
                  <td className="px-6 py-4 text-muted text-xs hidden lg:table-cell">
                    {new Date(admin.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  {isSuperAdmin && (
                    <td className="px-6 py-4 text-right">
                      {admin.id !== session.adminId && (
                        <button
                          onClick={() => handleDelete(admin.id, admin.name)}
                          disabled={deletingId === admin.id}
                          className="btn-fill h-9 rounded-lg border border-red-500/30 px-3 text-xs font-medium text-red-600 [--fill-bg:#dc2626] [--fill-fg:#fff] disabled:opacity-50 dark:text-red-400"
                        >
                          {deletingId === admin.id ? '...' : 'Remove'}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="border-t border-line px-6 py-3 text-xs text-muted bg-panel font-medium">
          {admins.length} total administrator{admins.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
