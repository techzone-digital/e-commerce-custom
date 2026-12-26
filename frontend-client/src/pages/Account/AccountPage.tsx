import React from 'react';
import { useAppSelector } from '@/store/hooks';
import { AddressList } from '@/features/addresses/components/AddressList';

export const AccountPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-text-main font-light italic">
          My Account
        </h1>
        <p className="mt-2 text-sm text-text-secondary font-sans">
          Manage your profile details and saved delivery addresses.
        </p>
      </header>

      {user && (
        <div className="bg-surface border border-border rounded-sm p-6">
          <h2 className="font-serif text-xl text-text-main font-light mb-4 pb-3 border-b border-border">
            Profile Details
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm font-sans">
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-secondary">
                Name
              </dt>
              <dd className="mt-1 text-text-main font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-secondary">
                Email
              </dt>
              <dd className="mt-1 text-text-main font-medium">{user.email}</dd>
            </div>
            {user.phone && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-text-secondary">
                  Phone
                </dt>
                <dd className="mt-1 text-text-main font-medium">
                  +91 {user.phone}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <AddressList />
    </section>
  );
};

export default AccountPage;

