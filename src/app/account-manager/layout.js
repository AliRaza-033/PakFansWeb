'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/account-manager/side-bar"
import AccountManagerHeader from "@/components/account-manager/AccountManagerHeader"


export default function AccountManagerLayout({ children }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && (!user || (user.publicMetadata?.role !== 'accounts_manager' ))) {
      router.push('/');
    }
  }, [user, isLoaded, router]);

  if (!isLoaded || !user || (user.publicMetadata?.role !== 'accounts_manager')) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <div className="flex flex-col flex-1 w-full min-h-screen">
        <AccountManagerHeader />
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}