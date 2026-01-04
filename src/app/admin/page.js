'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import AdminOrdersManagement from '@/components/admin/AdminOrdersManagement';
import Loading from './loading';

export default function AdminPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && (!user || user.publicMetadata?.role !== 'admin')) {
      toast.error('Access denied - Admin only');
      router.push('/');
    }
  }, [user, isLoaded, router]);

  if (!isLoaded) {
    return <Loading />;
  }

  return (
    <div className="w-full py-6 px-6">
      <AdminOrdersManagement />
    </div>
  );
}