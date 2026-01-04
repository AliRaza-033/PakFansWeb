'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  LayoutDashboard,
  Package,
  Users,
  Wallet,
  Truck,
  Wrench,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function Home() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }
  }, [isLoaded, user, router]);

  const getDashboardRoute = () => {
    const role = user?.publicMetadata?.role;
    switch (role) {
      case 'admin':
        return '/admin';
      case 'sales_manager':
        return '/sales-manager';
      case 'accounts_manager':
        return '/account-manager';
      case 'supervisor':
        return '/supervisor';
      default:
        return '/sign-in';
    }
  };

  const getRoleTitle = () => {
    const role = user?.publicMetadata?.role;
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'sales_manager':
        return 'Sales Manager';
      case 'accounts_manager':
        return 'Accounts Manager';
      case 'supervisor':
        return 'Supervisor';
      default:
        return 'User';
    }
  };

  const features = [
    {
      icon: Package,
      title: 'Order Lifecycle',
      desc: 'From booking to completion with full traceability',
    },
    {
      icon: Users,
      title: 'Customer Intelligence',
      desc: 'Complete customer history and engagement data',
    },
    {
      icon: Wallet,
      title: 'Accounts & Ledgers',
      desc: 'Invoices, adjustments, and balances in one place',
    },
    {
      icon: Truck,
      title: 'Dispatch Control',
      desc: 'Real-time delivery and logistics tracking',
    },
    {
      icon: Wrench,
      title: 'Installations',
      desc: 'Track field work progress and completion',
    },
    {
      icon: CheckCircle2,
      title: 'Automated Workflow',
      desc: 'No paperwork. No chaos. Just flow.',
    },
  ];

  if (!isLoaded || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* HERO */}
        <section className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/10 mb-6">
            <LayoutDashboard className="h-4 w-4 text-violet-400" />
            <span className="text-sm text-zinc-300">
              Enterprise Operations Platform
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            Pak Fan
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500">
              Management System
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 max-w-3xl mx-auto mb-10">
            A unified platform for orders, accounts, dispatch, installations,
            and role-based operations — built for scale.
          </p>

          <Button
            size="lg"
            onClick={() => router.push(getDashboardRoute())}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white px-10 py-6 rounded-xl text-lg font-semibold shadow-xl"
          >
            <span className="flex items-center gap-3">
              Open Dashboard
              <ArrowRight className="h-5 w-5" />
            </span>
          </Button>

          <p className="mt-4 text-sm text-zinc-500">
            Logged in as <span className="text-white font-medium">{getRoleTitle()}</span>
          </p>
        </section>

        {/* FEATURES */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
          {features.map((f, i) => (
            <div
              key={i}
              className="relative group rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 hover:bg-white/10 transition"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 mb-6 shadow-lg">
                <f.icon className="h-6 w-6 text-white" />
              </div>

              <h3 className="text-xl font-semibold mb-2">
                {f.title}
              </h3>

              <p className="text-zinc-400 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </section>

        {/* VALUE STATS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-10 text-center">
          {[
            { value: '100%', label: 'Digital Workflow' },
            { value: 'Real-Time', label: 'Order Visibility' },
            { value: '24/7', label: 'System Availability' },
          ].map((s, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-10"
            >
              <div className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500 mb-3">
                {s.value}
              </div>
              <div className="text-zinc-400 text-lg">
                {s.label}
              </div>
            </div>
          ))}
        </section>

      </div>
    </div>
  );
}
