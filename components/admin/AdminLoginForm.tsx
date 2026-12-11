'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction, type LoginState } from '@/app/actions/auth';
import AuthShell from '@/components/auth/AuthShell';
import { FormMessage, GoogleButton, OrDivider, PasswordField, SubmitButton, TextField } from '@/components/auth/fields';
import AdminHeader from '@/components/admin/AdminHeader';

const NOTICES: Record<string, string> = {
  'google-failed': 'Google sign-in didn’t finish. Try again, or use your email and password.',
  'google-denied': 'That Google account isn’t on the admin list. Choose another account, or ask a super admin to add it.',
};

export default function AdminLoginForm({ google, notice }: { google: boolean; notice?: string }) {
  const [state, formAction] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <>
      <AdminHeader />
      <div className="pt-20">
        <AuthShell
          title="Welcome back."
          lede="Sign in to manage PropertyJar Realty."
          tagline={
            <>
              Listings, payments
              <br />
              and the team.
            </>
          }
          blurb="The PropertyJar admin console. For staff accounts only."
          footer={
            <>
              Looking for your client or realtor account?{' '}
              <Link href="/sign-in" className="font-medium text-brand underline-offset-4 hover:underline">
                Sign in here
              </Link>
            </>
          }
        >
          {!state?.error && notice && NOTICES[notice] && (
            <div className="mb-6">
              <FormMessage error={NOTICES[notice]} />
            </div>
          )}
          {google && (
            <>
              <GoogleButton href="/api/auth/google?admin=1" />
              <OrDivider />
            </>
          )}
          <form action={formAction} className="space-y-5">
            <FormMessage error={state?.error} />
            <TextField label="Email address" name="email" type="email" autoComplete="email" placeholder="admin@propertyjarrealty.com" />
            <PasswordField label="Password" name="password" />
            <SubmitButton pending="Signing in…">Sign in</SubmitButton>
          </form>
        </AuthShell>
      </div>
    </>
  );
}
