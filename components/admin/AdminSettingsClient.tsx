'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { changePasswordAction } from '@/app/actions/admin';

export default function AdminSettingsClient() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handlePasswordChange(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData(e.currentTarget);
    const result = await changePasswordAction(formData);

    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess('Password updated successfully.');
      e.currentTarget.reset();
    }
  }

  const inputClass = 'w-full border border-line bg-paper px-4 py-3 pr-12 text-[15px] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none';
  const labelClass = 'mb-2 block text-sm font-medium text-ink';

  return (
    <div className="max-w-2xl">
      <div className="mb-10">
        <h2 className="text-3xl font-medium tracking-[-0.02em]">Settings</h2>
        <p className="mt-3 text-muted">Manage your administrative security and preferences.</p>
      </div>

      <div className="space-y-8">
        {}
        <div className="bg-paper border border-line rounded-xl p-5 sm:p-8">
          <h3 className="text-lg font-medium text-ink mb-6">Security & Password</h3>
          
          <form onSubmit={handlePasswordChange} className="space-y-6">
            <div>
              <label className={labelClass} htmlFor="currentPassword">Current Password</label>
              <div className="relative">
                <input 
                  id="currentPassword" 
                  name="currentPassword" 
                  type={showCurrent ? "text" : "password"} 
                  required 
                  placeholder="••••••••" 
                  className={inputClass} 
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand transition-colors p-1"
                >
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass} htmlFor="newPassword">New Password</label>
                <div className="relative">
                  <input 
                    id="newPassword" 
                    name="newPassword" 
                    type={showNew ? "text" : "password"} 
                    required 
                    minLength={8} 
                    placeholder="••••••••" 
                    className={inputClass} 
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand transition-colors p-1"
                  >
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className={labelClass} htmlFor="confirmPassword">Confirm New Password</label>
                <div className="relative">
                  <input 
                    id="confirmPassword" 
                    name="confirmPassword" 
                    type={showConfirm ? "text" : "password"} 
                    required 
                    minLength={8} 
                    placeholder="••••••••" 
                    className={inputClass} 
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand transition-colors p-1"
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</p>
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3">
                <p className="text-green-700 dark:text-green-400 text-sm font-medium">{success}</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="bg-brand text-on-brand h-12 px-8 rounded-lg font-medium text-sm whitespace-nowrap btn-fill btn-brand disabled:opacity-60"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {}
        <div className="bg-paper border border-line rounded-xl p-5 sm:p-8">
          <h3 className="text-lg font-medium text-ink mb-4">Account Information</h3>
          <p className="text-muted text-xs mb-6">Your profile details are managed by the System Administrator.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className={labelClass}>System Access Level</p>
              <p className="text-ink font-medium text-sm bg-panel px-4 py-3 rounded-xl border border-line inline-block">
                Authorized Administrator
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
