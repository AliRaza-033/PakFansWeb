'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '../ui/sidebar';
import NotificationBell from '@/components/NotificationBell';

export default function AccountManagerHeader() {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 md:h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
          <SidebarTrigger />
          <div className="min-w-0">
            <h1 className="text-lg md:text-2xl font-bold truncate">Account Manager Dashboard</h1>
            <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Manage accounts, ledgers and receipts</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          {user && (
            <>
              <div className="hidden lg:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium truncate max-w-[150px]">{user.fullName || user.firstName}</p>
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">Account Manager</Badge>
                </div>
                <Separator orientation="vertical" className="h-8" />
              </div>
              <Badge variant="outline" className="text-xs lg:hidden bg-green-50 text-green-700 border-green-300">Account Manager</Badge>
            </>
          )}
          <NotificationBell />
          <UserButton 
            afterSignOutUrl="/"
            appearance={{
              elements: {
                avatarBox: "w-8 h-8 md:w-10 md:h-10"
              }
            }}
          />
        </div>
      </div>
    </header>
  );
}
