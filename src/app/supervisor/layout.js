// the supervisor layout will be here having his sidebar he can only see orders assigned to him and related things

import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/supervisor/side-bar"
import SupervisorHeader from "@/components/supervisor/SupervisorHeader"

export default async function SupervisorLayout({ children }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <div className="flex flex-col flex-1 w-full min-h-screen">
        <SupervisorHeader />
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
