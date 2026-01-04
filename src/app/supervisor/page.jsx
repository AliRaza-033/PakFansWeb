'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import SupervisorOrdersManagement from '@/components/supervisor/SupervisorOrdersManagement';
import { Spinner } from '@/components/ui/spinner';

export default function SupervisorPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && (!user || user.publicMetadata?.role !== 'supervisor')) {
      toast.error('Access denied - Supervisor only');
      router.push('/');
    }
  }, [user, isLoaded, router]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="w-full">
      <SupervisorOrdersManagement />
    </div>
  );
}