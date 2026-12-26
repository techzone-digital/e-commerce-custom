import React from 'react';
import { Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { AddressList } from '@/features/addresses/components/AddressList';

export const AccountPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Page Header */}
      <header className="pb-6 border-b border-primary/35">
        <h1 className="font-serif text-3xl sm:text-4xl text-text-main font-normal tracking-tight">
          My Account
        </h1>
        <p className="mt-2 text-sm text-text-secondary font-sans">
          Welcome back! Manage your profile details and saved delivery addresses.
        </p>
      </header>

      {/* Profile Information Card */}
      {user && (
        <div className="bg-surface border border-border rounded-md shadow-[0_2px_12px_rgba(23,23,21,0.04)] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
              <div className="w-16 h-16 rounded-full bg-bg border border-primary/35 flex items-center justify-center shrink-0">
                <User className="w-7 h-7 text-primary" strokeWidth={1.5} />
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-text-secondary font-sans block mb-0.5">
                    Profile Information
                  </span>
                  <h2 className="font-serif text-2xl text-text-main font-medium leading-snug">
                    {user.name}
                  </h2>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-text-secondary font-sans">
                  <div className="inline-flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary shrink-0" />
                    <span>{user.email}</span>
                  </div>

                  {user.phone && (
                    <div className="inline-flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary shrink-0" />
                      <span>+91 {user.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-text-secondary font-sans border-l border-border pl-6">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Your personal details are secure with us.</span>
            </div>
          </div>
        </div>
      )}

      {/* Saved Addresses */}
      <AddressList />
    </section>
  );
};

export default AccountPage;
