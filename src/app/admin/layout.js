'use client';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/admin/side-bar"
import AdminHeader from "@/components/admin/AdminHeader"
import Loading from './loading';
export default function AdminLayout({ children }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  useEffect(() => {
    if (isLoaded && (!user || user.publicMetadata?.role !== 'admin')) {
      router.push('/');
    }
  }, [user, isLoaded, router]);
  if (!isLoaded || !user || user.publicMetadata?.role !== 'admin') {
    return (
      <div>
       <div className="flex items-center justify-center min-h-screen">
         <div className="text-center">
       <Loading />
          <p className="mt-4 text-muted-foreground">Checking permissions...</p>
         </div>
      </div>
      </div>
    );
  }
  return (<>
   <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <div className="flex-1 flex flex-col w-full overflow-x-auto">
        <AdminHeader />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </SidebarProvider>
  </>);
}
