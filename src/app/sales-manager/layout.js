import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/sales-manager/side-bar"
import SalesManagerHeader from "@/components/sales-manager/SalesManagerHeader"

export default async function SalesManagerLayout({ children }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <div className="flex flex-col flex-1 w-full min-h-screen">
        <SalesManagerHeader />
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
